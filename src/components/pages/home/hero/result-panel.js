import Box from 'components/elements/Box'
import Flex from 'components/elements/Flex'
import Output, { PANEL_HEIGHT } from 'components/pages/home/output'
import { SEARCH_EXAMPLE } from 'components/pages/home/catalog'
import ServerTiming from 'components/patterns/ServerTiming/ServerTiming'
import { trackEvent } from 'helpers/gtag'
import { touchTargets, transition, theme } from 'theme'
import React, { useEffect, useRef, useState } from 'react'
import styled, { keyframes } from 'styled-components'

import {
  Copy as CopyIcon,
  Check as CheckIcon,
  Globe as GlobeIcon
} from 'lucide-react'

import { CODE_TAB, INSTALL_COMMENT } from './constants'
import { JsonView } from './json-view'
import { PanelStatus } from './status-line'
import { GRADIENT, fadeIn, reduceMotion } from './primitives'
import {
  CodeContent,
  ErrorContent,
  HeadersContent,
  RateLimitedContent
} from './result-contents'
import { RESULT_PANEL_ID, ResultTabs, resultTabId } from './tab-bar'

const skeletonPulse = keyframes`
  0%, 100% { opacity: 1 }
  50% { opacity: 0.45 }
`

const loadingSlide = keyframes`
  0% { transform: translateX(-100%) }
  100% { transform: translateX(400%) }
`

const withoutProtocol = url => url.replace(/^https?:\/\//, '')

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
    width: '100%',
    maxWidth: '980px',
    mt: '14px',
    border: 1,
    borderColor: 'gray2',
    borderRadius: 5,
    overflow: 'hidden',
    bg: 'white',
    textAlign: 'left',
    boxShadow: '0 24px 60px -40px rgba(40, 10, 60, 0.35)'
  })};
`

const TabContent = styled.div`
  animation: ${fadeIn} ${transition.short};
  ${theme({ minHeight: [null, null, PANEL_HEIGHT, PANEL_HEIGHT] })};

  ${reduceMotion} {
    animation: none;
  }
`

const LoadingBar = styled.span`
  background: ${GRADIENT};
  animation: ${loadingSlide} 1s ease-in-out infinite;
  ${theme({
    position: 'absolute',
    top: 0,
    left: 0,
    height: '2px',
    width: '25%'
  })};
  ${reduceMotion} {
    animation: none;
    width: 100%;
    opacity: 0.4;
  }
`

const SkeletonLine = styled.span`
  animation: ${skeletonPulse} 1.2s ease-in-out infinite;
  ${theme({
    display: 'block',
    height: '12px',
    borderRadius: 3,
    bg: 'gray1'
  })};
  ${reduceMotion} {
    animation: none;
  }
`

const Skeleton = () => (
  <Box css={theme({ p: '22px' })}>
    {[92, 64, 78, 54, 70, 48, 60].map((w, i) => (
      <SkeletonLine
        key={w}
        css={theme({ mb: 3, width: `${w}%`, animationDelay: `${i * 90}ms` })}
      />
    ))}
  </Box>
)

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

export const ResultPanel = React.memo(({ tab, setTab, req }) => {
  const { D, status, body, headerRows, bars } = req
  const isLoading = status === 'loading'
  const isError = status === 'error'
  const isRateLimited = status === 'rate-limited'
  const hideTabs = isError || isRateLimited
  const canOpenRequest = !isLoading && D.vertical !== 'search'
  const snippet = CODE_TAB[D.vertical]
  const snippetArg = snippet.query ? SEARCH_EXAMPLE.query : D.fullUrl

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
    <Panel>
      {isLoading && <LoadingBar />}

      <Flex
        css={theme({
          alignItems: 'stretch',
          minHeight: '36px',
          bg: 'gray1',
          borderBottom: 1,
          borderBottomColor: 'black10'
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

      <TabContent
        key={isError ? 'error' : isRateLimited ? 'rate-limited' : tab}
        id={RESULT_PANEL_ID}
        role='tabpanel'
        aria-labelledby={resultTabId(tab)}
        tabIndex={0}
      >
        {isError && <ErrorContent req={req} />}

        {isRateLimited && <RateLimitedContent />}

        {!hideTabs &&
          tab === 'output' &&
          (isLoading || !body ? <Skeleton /> : <Output req={req} />)}

        {!hideTabs &&
          tab === 'data' &&
          (isLoading || !body
            ? (
              <Skeleton />
              )
            : (
              <JsonView src={body} comment={withoutProtocol(req.apiUrl)} />
              ))}

        {!hideTabs &&
          tab === 'headers' &&
          (isLoading || !headerRows
            ? (
              <Skeleton />
              )
            : (
              <HeadersContent headerRows={headerRows} />
              ))}

        {!hideTabs &&
          tab === 'timing' &&
          (isLoading || !bars
            ? (
              <Skeleton />
              )
            : (
              <ServerTiming bars={bars} maxHeight={PANEL_HEIGHT} />
              ))}

        {!hideTabs && tab === 'code' && (
          <CodeContent snippet={snippet} snippetArg={snippetArg} />
        )}
      </TabContent>
    </Panel>
  )
})
