import {
  DOCK_CLEARANCE,
  TOOLBAR_HEIGHT
} from 'components/patterns/BrowserToolbar/chrome'
import Box from 'components/elements/Box'
import Output, { PANEL_HEIGHT } from 'components/pages/home/output'
import ServerTiming from 'components/patterns/ServerTiming/ServerTiming'
import { space, transition, theme } from 'theme'
import React from 'react'
import styled, { keyframes } from 'styled-components'

import { CODE_TAB, searchDemoByUrl } from './constants'
import { JsonView } from './json-view'
import { GRADIENT, fadeIn, reduceMotion } from './primitives'
import {
  CodeContent,
  PromptContent,
  ErrorContent,
  HeadersContent,
  RateLimitedContent
} from './result-contents'
import { RESULT_PANEL_ID, resultTabId } from './tab-bar'

const skeletonPulse = keyframes`
  0%, 100% { opacity: 1 }
  50% { opacity: 0.45 }
`

const loadingSlide = keyframes`
  0% { transform: translateX(-100%) }
  100% { transform: translateX(400%) }
`

export const withoutProtocol = url => url.replace(/^https?:\/\//, '')
export { TOOLBAR_HEIGHT }

const PANEL_WITH_CHROME_HEIGHT = `calc(${PANEL_HEIGHT} + ${TOOLBAR_HEIGHT})`

const Viewport = styled.div`
  ${theme({
    position: 'relative',
    overflow: 'hidden',
    borderRadius: 5
  })};
`

const TabContent = styled.div`
  animation: ${fadeIn} ${transition.short};
  ${theme({
    display: 'flow-root',
    minHeight: [null, null, PANEL_WITH_CHROME_HEIGHT, PANEL_WITH_CHROME_HEIGHT]
  })};

  && > * {
    ${theme({
      pt: `calc(${TOOLBAR_HEIGHT} + ${space[3]})`,
      pb: DOCK_CLEARANCE,
      maxHeight: PANEL_WITH_CHROME_HEIGHT
    })};
  }

  && > iframe {
    ${theme({
      p: 0,
      mt: TOOLBAR_HEIGHT,
      height: `calc(${PANEL_HEIGHT} - ${DOCK_CLEARANCE})`,
      maxHeight: 'none'
    })};
  }

  ${reduceMotion} {
    animation: none;
  }
`

const LoadingBar = styled.span`
  background: ${GRADIENT};
  animation: ${loadingSlide} 1s ease-in-out infinite;
  ${theme({
    position: 'absolute',
    top: TOOLBAR_HEIGHT,
    left: 0,
    zIndex: 1,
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

export const requestView = req => {
  const { D, status } = req
  const searchDemo = D.vertical === 'search' && searchDemoByUrl(D.fullUrl)
  const snippet = searchDemo?.opts
    ? {
        ...CODE_TAB.search,
        opts: searchDemo.opts,
        comment: searchDemo.comment
      }
    : CODE_TAB[D.vertical]
  return {
    isLoading: status === 'loading',
    isError: status === 'error',
    isRateLimited: status === 'rate-limited',
    hideTabs: status === 'error' || status === 'rate-limited',
    snippet,
    snippetArg: searchDemo ? searchDemo.example.query : D.fullUrl
  }
}

export const showsCopyResult = (hideTabs, body, tab) =>
  tab === 'prompt' || (!hideTabs && Boolean(body))

const paneReady = (isLoading, present) => !isLoading && present

export const resultPanes = ({
  tab,
  isLoading,
  isError,
  isRateLimited,
  hideTabs,
  hasBody,
  hasHeaders,
  hasBars
}) => {
  const tabs = !hideTabs
  const prompt = tab === 'prompt'
  return {
    loadingBar: isLoading,
    contentKey:
      isError && !prompt
        ? 'error'
        : isRateLimited && !prompt
          ? 'rate-limited'
          : tab,
    error: isError && !prompt,
    rateLimited: isRateLimited && !prompt,
    output: tabs && tab === 'output',
    outputReady: paneReady(isLoading, hasBody),
    data: tabs && tab === 'data',
    dataReady: paneReady(isLoading, hasBody),
    headers: tabs && tab === 'headers',
    headersReady: paneReady(isLoading, hasHeaders),
    timing: tabs && tab === 'timing',
    timingReady: paneReady(isLoading, hasBars),
    code: tabs && tab === 'code',
    prompt
  }
}

export const ResultBody = React.memo(({ tab, req }) => {
  const { body, headerRows, bars } = req
  const { isLoading, isError, isRateLimited, hideTabs, snippet, snippetArg } =
    requestView(req)
  const panes = resultPanes({
    tab,
    isLoading,
    isError,
    isRateLimited,
    hideTabs,
    hasBody: Boolean(body),
    hasHeaders: Boolean(headerRows),
    hasBars: Boolean(bars)
  })

  return (
    <Viewport>
      {panes.loadingBar && <LoadingBar />}
      <TabContent
        key={panes.contentKey}
        id={RESULT_PANEL_ID}
        role='tabpanel'
        aria-labelledby={resultTabId(tab)}
        tabIndex={0}
      >
        {panes.error && <ErrorContent req={req} />}

        {panes.rateLimited && <RateLimitedContent />}

        {panes.output &&
          (panes.outputReady ? <Output req={req} /> : <Skeleton />)}

        {panes.data &&
          (panes.dataReady
            ? (
              <JsonView src={body} comment={withoutProtocol(req.apiUrl)} />
              )
            : (
              <Skeleton />
              ))}

        {panes.headers &&
          (panes.headersReady
            ? (
              <HeadersContent headerRows={headerRows} />
              )
            : (
              <Skeleton />
              ))}

        {panes.timing &&
          (panes.timingReady
            ? (
              <ServerTiming bars={bars} maxHeight={PANEL_HEIGHT} />
              )
            : (
              <Skeleton />
              ))}

        {panes.code && (
          <CodeContent snippet={snippet} snippetArg={snippetArg} />
        )}

        {panes.prompt && <PromptContent D={req.D} />}
      </TabContent>
    </Viewport>
  )
})
