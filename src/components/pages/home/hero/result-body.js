import { TOOLBAR_HEIGHT } from 'components/patterns/BrowserToolbar/chrome'
import Box from 'components/elements/Box'
import Output, { PANEL_HEIGHT } from 'components/pages/home/output'
import { SEARCH_EXAMPLE } from 'components/pages/home/catalog'
import ServerTiming from 'components/patterns/ServerTiming/ServerTiming'
import { space, transition, theme } from 'theme'
import React from 'react'
import styled, { keyframes } from 'styled-components'

import { CODE_TAB } from './constants'
import { JsonView } from './json-view'
import { GRADIENT, fadeIn, reduceMotion } from './primitives'
import {
  CodeContent,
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

const withoutProtocol = url => url.replace(/^https?:\/\//, '')
export { TOOLBAR_HEIGHT }

const DOCK_CLEARANCE = '64px'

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
      height: PANEL_HEIGHT,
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
  const snippet = CODE_TAB[D.vertical]
  return {
    isLoading: status === 'loading',
    isError: status === 'error',
    isRateLimited: status === 'rate-limited',
    hideTabs: status === 'error' || status === 'rate-limited',
    snippet,
    snippetArg: snippet.query ? SEARCH_EXAMPLE.query : D.fullUrl
  }
}

export const ResultBody = React.memo(({ tab, req }) => {
  const { body, headerRows, bars } = req
  const { isLoading, isError, isRateLimited, hideTabs, snippet, snippetArg } =
    requestView(req)

  return (
    <Viewport>
      {isLoading && <LoadingBar />}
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
    </Viewport>
  )
})
