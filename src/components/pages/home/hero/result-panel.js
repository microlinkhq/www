import Flex from 'components/elements/Flex'
import { whenCopied } from 'helpers/copy-text'
import { trackEvent } from 'helpers/gtag'
import { space, transition, theme } from 'theme'
import React, { useEffect, useRef, useState } from 'react'
import styled from 'styled-components'
import {
  HeaderAction,
  TOOLBAR_LAYOUT,
  TabsDock,
  WINDOW_FRAME,
  frosted
} from 'components/patterns/BrowserToolbar/chrome'

import {
  Copy as CopyIcon,
  Check as CheckIcon,
  ExternalLink as ExternalLinkIcon
} from 'lucide-react'

import heroDemoRequests from 'components/pages/home/hero-demo-requests'

import { INSTALL_COMMENT, agentPrompt } from './constants'
import {
  ResultBody,
  TOOLBAR_HEIGHT,
  requestView,
  showsCopyResult
} from './result-body'
import { ResultTabs } from './tab-bar'

const { runsFunction } = heroDemoRequests

const Toolbar = styled.div`
  ${frosted}
  ${theme({
    position: 'absolute',
    top: 0,
    right: 0,
    left: 0,
    zIndex: 20,
    ...TOOLBAR_LAYOUT,
    height: TOOLBAR_HEIGHT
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

const Panel = styled.div`
  ${theme({
    position: 'relative',
    zIndex: 20,
    width: '100%',
    maxWidth: '980px',
    mt: 4,
    ...WINDOW_FRAME,
    textAlign: 'left'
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

export const copyPayload = (req, tab, snippet, snippetArg) =>
  tab === 'prompt'
    ? agentPrompt(req.D)
    : `// ${req.apiUrl}\n${copyBody(req, tab, snippet, snippetArg)}`

export const trackResultCopy = (tab, D) =>
  tab === 'prompt'
    ? trackEvent('hero copy prompt', { product: D.vertical })
    : trackEvent('hero copy result', { tab, product: D.vertical })

export const copyLabel = tab =>
  tab === 'prompt' ? 'Copy prompt' : 'Copy result'

const CopyResultButton = styled(HeaderAction)`
  &[data-copied='true'],
  &[data-copied='true']:hover {
    ${theme({ color: 'green8' })};
  }
`

const ResultActions = React.memo(({ tab, req }) => {
  const { D, body } = req
  const { isLoading, hideTabs, snippet, snippetArg } = requestView(req)
  const canOpenRequest =
    !isLoading && D.vertical !== 'search' && !runsFunction(D.vertical)

  const [copied, setCopied] = useState(false)
  const copiedTimer = useRef(null)
  useEffect(() => () => clearTimeout(copiedTimer.current), [])

  const copyResult = () => {
    whenCopied(copyPayload(req, tab, snippet, snippetArg), () => {
      trackResultCopy(tab, D)
      setCopied(true)
      clearTimeout(copiedTimer.current)
      copiedTimer.current = setTimeout(() => setCopied(false), 1500)
    })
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
      {showsCopyResult(hideTabs, body, tab) && (
        <CopyResultButton
          type='button'
          data-copied={copied}
          title={copyLabel(tab)}
          aria-label={copyLabel(tab)}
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
