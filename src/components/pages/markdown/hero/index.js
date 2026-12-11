import React, { useEffect, useMemo, useRef, useState } from 'react'
import { theme } from 'theme'
import Box from 'components/elements/Box'
import Flex from 'components/elements/Flex'
import { useBrowserNavigation } from 'components/hook/use-browser-navigation'
import { BrowserToolbar } from 'components/patterns/BrowserToolbar/BrowserToolbar'
import { BrowserWindow } from 'components/patterns/BrowserToolbar/BrowserWindow'
import { HERO_LAYOUT } from '../shared'
import { SAVED_EXAMPLE } from '../saved-example'
import { trackEvent } from 'helpers/gtag'
import { HeroIntro } from './intro'
import { DEFAULT_MARKDOWN_TOGGLES } from './markdown-options'
import { MarkdownOptions } from './options'
import { Viewport } from './viewport'
import {
  markdownQuery,
  markdownSnippets,
  useFetchMarkdown
} from './use-fetch-markdown'
import { useStreamedContent } from './use-streamed-content'

const DEFAULT_HISTORY = [
  SAVED_EXAMPLE.url,
  'https://microlink.io',
  'https://unavatar.io',
  'https://stripe.com'
]

export const Hero = function Hero ({
  onRequestTiming,
  heroLayout = HERO_LAYOUT
}) {
  const [output, setOutput] = useState(SAVED_EXAMPLE)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState(null)
  const [options, setOptions] = useState(DEFAULT_MARKDOWN_TOGGLES)
  const abortRef = useRef(null)

  const { displayedContent } = useStreamedContent(output.markdown)

  const fetchMarkdown = useFetchMarkdown({
    onRequestTiming,
    abortRef,
    setIsLoading,
    setError,
    setOutput,
    options
  })

  useEffect(() => () => abortRef.current?.abort(), [])

  const browser = useBrowserNavigation({
    firstUrl: SAVED_EXAMPLE.url,
    defaultHistory: DEFAULT_HISTORY,
    load: fetchMarkdown,
    hasNerdStats: Boolean(output.nerdStats),
    detailsPending: isLoading
  })

  const snippets = useMemo(
    () => markdownSnippets(browser.currentUrl, options),
    [browser.currentUrl, options]
  )
  const apiUrl = `https://api.microlink.io?${markdownQuery(
    browser.currentUrl,
    options
  )}`

  const handleToggle = (name, checked) => {
    const nextOptions = { ...options, [name]: checked }
    setOptions(nextOptions)
    trackEvent('demo option', { product: 'markdown', option: name, checked })
    fetchMarkdown(browser.currentUrl, { options: nextOptions })
  }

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
          maxWidth: heroLayout.maxWidth,
          mx: 'auto',
          flexDirection: ['column', 'column', 'column', 'row'],
          alignItems: ['center', 'center', 'center', 'stretch'],
          gap: heroLayout.gap
        })}
      >
        <HeroIntro heroLayout={heroLayout} />
        <Flex
          css={theme({
            width: ['100%', '100%', '100%', heroLayout.mainWidth],
            minWidth: '0',
            pt: [4, 4, 5, 0],
            flexDirection: 'column',
            justifyContent: 'center',
            alignItems: 'center'
          })}
        >
          <Box
            css={theme({
              display: 'inline-flex',
              flexDirection: 'column',
              maxWidth: ['100%', '95%', '85%', '100%'],
              width: ['100%', '95%', '85%', '100%'],
              position: 'relative'
            })}
          >
            <BrowserWindow onClick={browser.handleWindowClick}>
              <BrowserToolbar
                {...browser.toolbar}
                apiUrl={apiUrl}
                content={{
                  headers: output.nerdStats,
                  snippets,
                  response: output.nerdResponse
                }}
              />
              <Viewport
                displayedContent={displayedContent}
                isLoading={isLoading}
                details={browser.details}
                nerdStats={output.nerdStats}
                snippets={snippets}
                nerdResponse={output.nerdResponse}
                error={error}
                setError={setError}
              />
            </BrowserWindow>
            <MarkdownOptions options={options} onToggle={handleToggle} />
          </Box>
        </Flex>
      </Flex>
    </Flex>
  )
}
