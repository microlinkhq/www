import React, { useEffect, useMemo, useRef, useState } from 'react'
import { agentUrlPrompt } from 'helpers/agent-prompt'
import { theme } from 'theme'
import Box from 'components/elements/Box'
import Flex from 'components/elements/Flex'
import { useBrowserNavigation } from 'components/hook/use-browser-navigation'
import { useSavedResult } from 'components/hook/use-saved-result'
import { BrowserToolbar } from 'components/patterns/BrowserToolbar/BrowserToolbar'
import { BrowserWindow } from 'components/patterns/BrowserToolbar/BrowserWindow'
import { STORY_LAYOUT } from 'components/patterns/ProductStory/shared'
import { HeroIntro } from './intro'
import { Viewport } from './viewport'
import { screenshotSnippets, useFetchScreenshot } from './use-fetch-screenshot'
import { useOptionToggles } from 'components/hook/use-option-toggles'
import { OptionToggles } from 'components/patterns/OptionToggles/OptionToggles'
import { SCREENSHOT_TOGGLES, screenshotQuery } from './screenshot-options'

const FIRST_URL = 'https://apple.com'
const FIRST_IMAGE_URL = 'https://cdn.microlink.io/www/apple.png'

const DEFAULT_HISTORY = [
  'https://apple.com',
  'https://microlink.io',
  'https://unavatar.io'
]

export const Hero = function Hero ({
  onRequestTiming,
  heroLayout = STORY_LAYOUT
}) {
  const [screenshotSrc, setScreenshotSrc] = useState(FIRST_IMAGE_URL)
  const [imgKey, setImgKey] = useState(0)
  const [imgVisible, setImgVisible] = useState(true)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState(null)
  const [nerdStats, setNerdStats] = useState(null)
  const [nerdResponse, setNerdResponse] = useState(null)
  const abortRef = useRef(null)
  const hasImageRef = useRef(false)
  const awaitingSrcRef = useRef(null)

  const { isSaved, setFromResult } = useSavedResult(setScreenshotSrc)

  const [options, handleToggle] = useOptionToggles({
    toggles: SCREENSHOT_TOGGLES,
    product: 'screenshot',
    onChange: nextOptions =>
      fetchScreenshot(browser.currentUrl, { options: nextOptions })
  })

  const fetchScreenshot = useFetchScreenshot({
    onRequestTiming,
    abortRef,
    setIsLoading,
    setError,
    setNerdStats,
    setNerdResponse,
    setScreenshotSrc: setFromResult,
    awaitingSrcRef,
    setImgKey,
    setImgVisible,
    options
  })

  useEffect(() => () => abortRef.current?.abort(), [])

  const browser = useBrowserNavigation({
    firstUrl: FIRST_URL,
    defaultHistory: DEFAULT_HISTORY,
    load: fetchScreenshot,
    hasNerdStats: Boolean(nerdStats),
    detailsPending: isLoading
  })

  const snippets = useMemo(
    () => screenshotSnippets(browser.currentUrl, options),
    [browser.currentUrl, options]
  )
  const prompt = agentUrlPrompt('screenshot', browser.currentUrl)
  const apiUrl = `https://api.microlink.io?${screenshotQuery(
    browser.currentUrl,
    options
  )}`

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
                  headers: nerdStats,
                  snippets,
                  prompt,
                  response: nerdResponse
                }}
              />
              <Viewport
                imgKey={imgKey}
                screenshotSrc={screenshotSrc}
                imgVisible={imgVisible}
                setImgVisible={setImgVisible}
                isLoading={isLoading}
                setIsLoading={setIsLoading}
                hasImageRef={hasImageRef}
                isFullPage={options.fullPage}
                awaitingSrcRef={awaitingSrcRef}
                isSaved={isSaved}
                details={browser.details}
                nerdStats={nerdStats}
                snippets={snippets}
                prompt={prompt}
                nerdResponse={nerdResponse}
                error={error}
                setError={setError}
              />
            </BrowserWindow>
            <OptionToggles
              label='Screenshot options'
              toggles={SCREENSHOT_TOGGLES}
              values={options}
              onToggle={handleToggle}
            />
          </Box>
        </Flex>
      </Flex>
    </Flex>
  )
}
