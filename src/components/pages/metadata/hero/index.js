import React, { useEffect, useRef, useState } from 'react'
import { theme } from 'theme'
import Box from 'components/elements/Box'
import Flex from 'components/elements/Flex'
import { useBrowserNavigation } from 'components/hook/use-browser-navigation'
import { ApiFooter } from 'components/patterns/BrowserToolbar/ApiFooter'
import { BrowserToolbar } from 'components/patterns/BrowserToolbar/BrowserToolbar'
import { BrowserWindow } from 'components/patterns/BrowserToolbar/BrowserWindow'
import { FIRST_URL, HERO_LAYOUT } from '../shared'
import { SAVED_METADATA } from 'helpers/saved-metadata'
import { HeroIntro } from './intro'
import { Viewport } from './viewport'
import {
  metadataQuery,
  metadataSnippet,
  useFetchMetadata
} from './use-fetch-metadata'

const DEFAULT_HISTORY = [
  SAVED_METADATA.url,
  FIRST_URL,
  'https://unavatar.io',
  'https://plausible.io'
]

export const Hero = function Hero ({
  onRequestTiming,
  onUrlChange,
  onDataChange
}) {
  const [metaData, setMetaData] = useState(SAVED_METADATA)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState(null)
  const [nerdStats, setNerdStats] = useState(null)
  const abortRef = useRef(null)

  const fetchMetadata = useFetchMetadata({
    onRequestTiming,
    onUrlChange,
    onDataChange,
    abortRef,
    setIsLoading,
    setError,
    setMetaData,
    setNerdStats
  })

  useEffect(() => () => abortRef.current?.abort(), [])

  const browser = useBrowserNavigation({
    firstUrl: SAVED_METADATA.url,
    defaultHistory: DEFAULT_HISTORY,
    load: fetchMetadata,
    hasNerdStats: Boolean(nerdStats?.stats),
    detailsPending: isLoading
  })

  const sdkSnippet = metadataSnippet(browser.currentUrl)
  const apiUrl = `https://api.microlink.io?${metadataQuery(browser.currentUrl)}`

  return (
    <Flex
      id='hero'
      as='section'
      css={theme({
        flexDirection: 'column',
        alignItems: 'center',
        pt: [3, 3, 1, 0],
        pb: [4, 4, 5, 5],
        px: [2, 3, 4, 5]
      })}
    >
      <Flex
        css={theme({
          width: '100%',
          maxWidth: HERO_LAYOUT.maxWidth,
          mx: 'auto',
          flexDirection: ['column', 'column', 'column', 'row'],
          alignItems: ['center', 'center', 'center', 'stretch'],
          gap: HERO_LAYOUT.gap
        })}
      >
        <HeroIntro />
        <Flex
          css={theme({
            width: ['100%', '100%', '100%', HERO_LAYOUT.mainWidth],
            minWidth: 0,
            pt: [4, 4, 5, 0],
            flexDirection: 'column',
            justifyContent: 'center',
            alignItems: 'center'
          })}
        >
          <Box
            css={theme({
              display: 'flex',
              flexDirection: 'column',
              maxWidth: ['100%', '95%', '85%', '100%'],
              width: ['100%', '95%', '85%', '100%'],
              minWidth: 0,
              position: 'relative'
            })}
          >
            <BrowserWindow onClick={browser.handleWindowClick}>
              <BrowserToolbar
                {...browser.toolbar}
                apiUrl={apiUrl}
                content={{
                  stats: nerdStats?.stats,
                  query: sdkSnippet,
                  response: nerdStats?.response
                }}
              />
              <Viewport
                metaData={metaData}
                isSaved={metaData === SAVED_METADATA}
                isLoading={isLoading}
                details={browser.details}
                nerdStats={nerdStats}
                sdkSnippet={sdkSnippet}
                error={error}
                setError={setError}
              />
              <ApiFooter apiUrl={apiUrl} product='metadata' />
            </BrowserWindow>
          </Box>
        </Flex>
      </Flex>
    </Flex>
  )
}
