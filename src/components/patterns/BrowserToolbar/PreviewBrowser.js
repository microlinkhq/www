import React from 'react'
import styled from 'styled-components'
import { theme, transition } from 'theme'
import Box from 'components/elements/Box'
import { useBrowserNavigation } from 'components/hook/use-browser-navigation'
import { useQueryState } from 'components/hook/use-query-state'
import NerdStatsOverlay, {
  buildSdkQuery,
  extractNerdStats
} from 'components/patterns/NerdStats/NerdStats'
import { SavedLabel } from 'components/patterns/SavedLabel'
import { ensureProtocol } from 'helpers/browser-address'
import { trackEvent } from 'helpers/gtag'
import { ApiFooter } from './ApiFooter'
import { BrowserToolbar } from './BrowserToolbar'
import { BrowserWindow } from './BrowserWindow'

const NERD_QUERY_OPTIONS = { meta: true }

const PreviewArea = styled(Box)`
  ${theme({ position: 'relative', width: '100%', minWidth: 0 })};

  & > :first-child {
    transition: opacity ${transition.medium};
  }

  &[aria-busy='true'] > :first-child {
    opacity: 0.4;
  }
`

const useDeepLinkUrl = () => {
  const [query] = useQueryState()
  const url = query?.url
  return typeof url === 'string' && url ? ensureProtocol(url) : undefined
}

export const PreviewBrowser = ({
  data,
  savedUrl,
  isSaved,
  isLoading,
  response,
  onSubmit,
  product,
  header,
  children
}) => {
  const nerdStats = extractNerdStats(response?.headers)
  const deepLinkUrl = useDeepLinkUrl()

  const load = (url, { track, needsResponseDetails } = {}) => {
    if (track) trackEvent('demo submit', { product })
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
    isLoading,
    followUrl: deepLinkUrl
  })

  const apiUrl = `https://api.microlink.io?url=${encodeURIComponent(
    browser.currentUrl
  )}`

  return (
    <BrowserWindow onClick={browser.handleWindowClick}>
      <BrowserToolbar {...browser.toolbar} />
      {header}
      <PreviewArea aria-busy={isLoading}>
        {children}
        {isSaved && <SavedLabel />}
        {browser.showNerdStats && nerdStats && (
          <NerdStatsOverlay
            stats={nerdStats}
            mqlQuery={buildSdkQuery(data.url, NERD_QUERY_OPTIONS)}
            responseData={JSON.stringify(data, null, 2)}
          />
        )}
      </PreviewArea>
      <ApiFooter apiUrl={apiUrl} product={product} />
    </BrowserWindow>
  )
}
