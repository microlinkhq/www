import Flex from 'components/elements/Flex'
import { trackEvent } from 'helpers/gtag'
import { space, touchTargets, transition, theme } from 'theme'
import React, { useEffect, useRef, useState } from 'react'
import styled, { css } from 'styled-components'

import {
  Copy as CopyIcon,
  Check as CheckIcon,
  ExternalLink as ExternalLinkIcon
} from 'lucide-react'

import { INSTALL_COMMENT } from './constants'
import { ResultBody, TOOLBAR_HEIGHT, requestView } from './result-body'
import { ResultTabs } from './tab-bar'

const ACTION_SIZE = '32px'
const ADDRESS_MAX_WIDTH = '640px'

const HeaderAction = styled.button`
  cursor: pointer;
  touch-action: manipulation;
  transition: color ${transition.short};
  ${theme({
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    minWidth: [touchTargets.minHeight, ACTION_SIZE, ACTION_SIZE, ACTION_SIZE],
    height: ACTION_SIZE,
    p: 0,
    border: 0,
    bg: 'transparent',
    color: 'black60',
    borderRadius: 3
  })};

  @media (hover: hover) and (pointer: fine) {
    &:hover {
      ${theme({ color: 'black', bg: 'black05' })};
    }
  }
`

const frosted = css`
  backdrop-filter: saturate(180%) blur(${space[2]});
  -webkit-backdrop-filter: saturate(180%) blur(${space[2]});
`

const Toolbar = styled.div`
  ${frosted}
  ${theme({
    position: 'absolute',
    top: 0,
    right: 0,
    left: 0,
    zIndex: 20,
    height: TOOLBAR_HEIGHT,
    display: 'grid',
    gridTemplateColumns: [
      'minmax(0, 1fr) auto',
      `1fr minmax(0, ${ADDRESS_MAX_WIDTH}) 1fr`,
      `1fr minmax(0, ${ADDRESS_MAX_WIDTH}) 1fr`,
      `1fr minmax(0, ${ADDRESS_MAX_WIDTH}) 1fr`
    ],
    alignItems: 'center',
    columnGap: 2,
    px: [2, 3, 3, 3],
    bg: 'white80',
    borderBottom: 1,
    borderBottomColor: 'black05',
    borderTopLeftRadius: 5,
    borderTopRightRadius: 5
  })};
`

const Stage = styled.div`
  ${theme({ position: 'relative' })};
`

const STALE_BLUR = space[1]

const Veil = styled.div`
  backdrop-filter: blur(${STALE_BLUR});
  -webkit-backdrop-filter: blur(${STALE_BLUR});
  transition: opacity ${transition.medium};
  ${theme({
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    zIndex: 1,
    bg: 'white30',
    borderRadius: 5,
    pointerEvents: 'none'
  })};
  opacity: ${({ $visible }) => ($visible ? 1 : 0)};
`

const TabsDock = styled.div`
  ${frosted}
  ${theme({
    position: 'absolute',
    right: [2, 3, 3, 3],
    bottom: [2, 3, 3, 3],
    zIndex: 2,
    maxWidth: `calc(100% - ${space[3]})`,
    overflowX: 'auto',
    bg: 'white80',
    borderRadius: 3,
    boxShadow: '0 8px 24px -12px rgba(40, 10, 60, 0.35)'
  })};
`

const Panel = styled.div`
  ${theme({
    position: 'relative',
    zIndex: 20,
    width: '100%',
    maxWidth: '980px',
    mt: 4,
    border: 1,
    borderColor: 'gray2',
    borderRadius: 5,
    bg: 'white',
    textAlign: 'left',
    boxShadow: '0 24px 60px -40px rgba(40, 10, 60, 0.35)'
  })};
`

const OpenRequestLink = styled(HeaderAction)`
  ${theme({ display: ['none', 'inline-flex', 'inline-flex', 'inline-flex'] })};
`

const jsValueText = value => {
  if (typeof value === 'string') {
    return `'${value.replace(/\\/g, '\\\\').replace(/'/g, "\\'")}'`
  }
  if (typeof value !== 'object' || value === null) return String(value)
  return `{ ${Object.entries(value)
    .map(([k, v]) => `${k}: ${jsValueText(v)}`)
    .join(', ')} }`
}

const snippetText = (snippet, arg) => {
  const call = snippet.code
    ? `(\n  '${arg}',\n  ${snippet.code}\n)`
    : `('${arg}'${snippet.opts ? `, ${jsValueText(snippet.opts)}` : ''})`
  return [
    INSTALL_COMMENT,
    "import createClient from 'microlink.io'",
    '',
    'const microlink = createClient({ apiKey: process.env.MICROLINK_API_KEY })',
    '',
    `const ${snippet.binding} = await microlink.${snippet.method}${call}`,
    '',
    `// ${snippet.comment}`,
    `console.log(${snippet.log})`
  ].join('\n')
}

const copyBody = (req, tab, snippet, snippetArg) => {
  if (tab === 'headers') {
    return (req.headerRows || []).map(({ k, v }) => `${k}: ${v}`).join('\n')
  }
  if (tab === 'timing') {
    return (req.bars || [])
      .map(({ name, dur, share }) => `${name}  ${dur} (${share})`)
      .join('\n')
  }
  if (tab === 'code') return snippetText(snippet, snippetArg)
  return JSON.stringify(req.body, null, 2)
}

const copyPayload = (req, tab, snippet, snippetArg) =>
  `// ${req.apiUrl}\n${copyBody(req, tab, snippet, snippetArg)}`

const CopyResultButton = styled(HeaderAction)`
  &[data-copied='true'] {
    ${theme({ color: 'green8' })};
  }
`

const ResultActions = React.memo(({ tab, req }) => {
  const { D, body } = req
  const { isLoading, hideTabs, snippet, snippetArg } = requestView(req)
  const canOpenRequest = !isLoading && D.vertical !== 'search'

  const [copied, setCopied] = useState(false)
  const copiedTimer = useRef(null)
  useEffect(() => () => clearTimeout(copiedTimer.current), [])

  const copyResult = () => {
    if (typeof navigator === 'undefined' || !navigator.clipboard) return
    navigator.clipboard
      .writeText(copyPayload(req, tab, snippet, snippetArg))
      .then(() => {
        trackEvent('hero copy result', { tab, product: D.vertical })
        setCopied(true)
        clearTimeout(copiedTimer.current)
        copiedTimer.current = setTimeout(() => setCopied(false), 1500)
      })
      .catch(() => {})
  }

  return (
    <Flex
      role='group'
      aria-label='Result actions'
      css={theme({ justifySelf: 'end', alignItems: 'center', gap: 1 })}
    >
      {canOpenRequest && (
        <OpenRequestLink
          as='a'
          href={req.apiUrl}
          target='_blank'
          rel='noopener noreferrer'
          title='Open API request in browser'
          aria-label='Open API request in browser'
        >
          <ExternalLinkIcon size={16} aria-hidden='true' />
        </OpenRequestLink>
      )}
      {!hideTabs && body && (
        <CopyResultButton
          type='button'
          data-copied={copied}
          title='Copy result'
          aria-label='Copy result'
          onClick={copyResult}
        >
          {copied
            ? (
              <CheckIcon size={16} aria-hidden='true' />
              )
            : (
              <CopyIcon size={16} aria-hidden='true' />
              )}
        </CopyResultButton>
      )}
    </Flex>
  )
})

const ResultTabsDock = React.memo(({ tab, setTab }) => (
  <TabsDock>
    <ResultTabs tab={tab} setTab={setTab} />
  </TabsDock>
))

export const ResultPanel = ({ tab, setTab, req, stale, children }) => (
  <Panel>
    <Toolbar>
      {children}
      <ResultActions tab={tab} req={req} />
    </Toolbar>
    <Stage>
      <ResultBody tab={tab} req={req} />
      <Veil $visible={stale} aria-hidden='true' data-stale={stale} />
      <ResultTabsDock tab={tab} setTab={setTab} />
    </Stage>
  </Panel>
)
