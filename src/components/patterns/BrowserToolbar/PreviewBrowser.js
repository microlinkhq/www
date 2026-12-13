import React, { useMemo, useState } from 'react'
import { agentUrlPrompt } from 'helpers/agent-prompt'
import styled from 'styled-components'
import { theme, transition } from 'theme'
import Box from 'components/elements/Box'
import { useBrowserNavigation } from 'components/hook/use-browser-navigation'
import { useQueryState } from 'components/hook/use-query-state'
import { responseHeaders } from 'helpers/response-headers'
import { SavedLabel } from 'components/patterns/SavedLabel'
import { trackEvent } from 'helpers/gtag'
import { mqlCode } from 'helpers/mql-code'
import { BrowserDetails } from './BrowserDetails'
import { BrowserToolbar } from './BrowserToolbar'
import { BrowserWindow } from './BrowserWindow'
import { DOCK_CLEARANCE } from './chrome'

const SNIPPET_OPTIONS = { meta: true }

const PreviewArea = styled(Box)`
  ${theme({
    position: 'relative',
    width: '100%',
    minWidth: 0,
    pb: DOCK_CLEARANCE
  })};

  & > :first-child {
    transition: opacity ${transition.medium};
  }

  &[aria-busy='true'] > :first-child {
    opacity: 0.4;
  }
`

const PROMPT_PRODUCT = { 'link-preview': 'preview', embed: 'embed' }

const useDeepLinkUrl = () => {
  const [query] = useQueryState()
  const url = query?.url
  return typeof url === 'string' ? url : undefined
}

export const PreviewBrowser = ({
  data,
  savedUrl,
  isSaved,
  isLoading,
  hasFailed,
  response,
  onSubmit,
  product,
  header,
  children
}) => {
  const nerdStats = isLoading ? null : responseHeaders(response?.headers)
  const responseJson = useMemo(() => JSON.stringify(data, null, 2), [data])
  const [loadSkipsCache, setLoadSkipsCache] = useState(false)
  const deepLinkUrl = useDeepLinkUrl()

  const load = (url, { track, needsResponseDetails } = {}) => {
    if (track) trackEvent('demo submit', { product })
    setLoadSkipsCache(Boolean(needsResponseDetails))
    onSubmit(url, {
      queryUrl: url,
      syncQuery: false,
      skipCache: Boolean(needsResponseDetails)
    })
  }

  const browser = useBrowserNavigation({
    firstUrl: savedUrl,
    defaultHistory: [savedUrl],
    load,
    hasNerdStats: Boolean(nerdStats),
    detailsPending: isLoading && loadSkipsCache,
    followUrl: deepLinkUrl
  })

  const apiUrl = `https://api.microlink.io?url=${encodeURIComponent(
    browser.currentUrl
  )}`

  const snippets = useMemo(
    () => mqlCode(browser.currentUrl, SNIPPET_OPTIONS),
    [browser.currentUrl]
  )

  const [body, setBody] = useState({ data, url: savedUrl })
  if (data !== body.data) setBody({ data, url: browser.currentUrl })
  const showsBody = !isLoading && !hasFailed && body.url === browser.currentUrl

  const content = {
    headers: nerdStats,
    snippets,
    prompt: agentUrlPrompt(PROMPT_PRODUCT[product], browser.currentUrl),
    response: showsBody ? responseJson : null
  }

  return (
    <BrowserWindow onClick={browser.handleWindowClick}>
      <BrowserToolbar {...browser.toolbar} apiUrl={apiUrl} content={content} />
      {header}
      <PreviewArea aria-busy={isLoading}>
        {children}
        {isSaved && <SavedLabel />}
        <BrowserDetails
          {...browser.details}
          isLoading={isLoading}
          {...content}
        />
      </PreviewArea>
    </BrowserWindow>
  )
}
