import Box from 'components/elements/Box'
import Flex from 'components/elements/Flex'
import { trackEvent } from 'helpers/gtag'
import { touchTargets, transition, theme } from 'theme'
import React, { useEffect, useRef, useState } from 'react'
import styled from 'styled-components'

import {
  Copy as CopyIcon,
  Check as CheckIcon,
  Globe as GlobeIcon
} from 'lucide-react'

import { INSTALL_COMMENT } from './constants'
import { PanelStatus } from './status-line'
import { ResultBody, requestView } from './result-body'
import { ResultTabs } from './tab-bar'

const HeaderAction = styled.button`
  cursor: pointer;
  touch-action: manipulation;
  transition: color ${transition.short};
  ${theme({
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    minWidth: [touchTargets.minHeight, '28px', '28px', '28px'],
    height: '100%',
    p: 0,
    border: 0,
    bg: 'transparent',
    color: 'black50',
    borderRadius: 2
  })};

  @media (hover: hover) and (pointer: fine) {
    &:hover {
      ${theme({ color: 'black' })};
    }
  }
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

const ResultHeader = React.memo(({ tab, setTab, req }) => {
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
      css={theme({
        alignItems: 'stretch',
        minHeight: '36px',
        bg: 'gray1',
        borderBottom: 1,
        borderBottomColor: 'black10',
        borderTopLeftRadius: 5,
        borderTopRightRadius: 5
      })}
    >
      <Box css={theme({ flex: 1, minWidth: 0 })}>
        <ResultTabs tab={tab} setTab={setTab} />
      </Box>
      <Flex
        role='group'
        aria-label='Result actions'
        css={theme({ alignItems: 'stretch', gap: 1, px: 2 })}
      >
        <PanelStatus req={req} />
        {canOpenRequest && (
          <HeaderAction
            as='a'
            href={req.apiUrl}
            target='_blank'
            rel='noopener noreferrer'
            title='Open API request in browser'
            aria-label='Open API request in browser'
          >
            <GlobeIcon size={16} aria-hidden='true' />
          </HeaderAction>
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
    </Flex>
  )
})

export const ResultPanel = ({ tab, setTab, req, children }) => (
  <Panel>
    <ResultHeader tab={tab} setTab={setTab} req={req} />
    {children}
    <ResultBody tab={tab} req={req} />
  </Panel>
)
