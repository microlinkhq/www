import React, { useCallback, useMemo } from 'react'
import { agentUrlPrompt } from 'helpers/agent-prompt'
import { mqlCode } from 'helpers/mql-code'
import { theme } from 'theme'
import Box from 'components/elements/Box'
import Flex from 'components/elements/Flex'
import { useBrowserNavigation } from 'components/hook/use-browser-navigation'
import { HeroWindow } from 'components/patterns/BrowserHero/HeroWindow'
import { STORY_LAYOUT } from 'components/patterns/ProductStory/shared'
import { HeroIntro } from './intro'
import { Viewport } from './viewport'
import { DEFAULT_HISTORY, FIRST_URL, useCapture } from '../use-capture'
import { useOptionToggles } from 'components/hook/use-option-toggles'
import { OptionToggles } from 'components/patterns/OptionToggles/OptionToggles'
import {
  SCREENSHOT_TOGGLES,
  screenshotParams,
  screenshotQuery
} from './screenshot-options'

export const Hero = function Hero ({
  onRequestTiming,
  heroLayout = STORY_LAYOUT
}) {
  const { hero, image, capture } = useCapture(onRequestTiming)

  const [options, handleToggle] = useOptionToggles({
    toggles: SCREENSHOT_TOGGLES,
    product: 'screenshot',
    onChange: nextOptions =>
      fetchScreenshot(browser.currentUrl, { options: nextOptions })
  })

  const fetchScreenshot = useCallback(
    (url, { track, options: requestOptions = options } = {}) =>
      capture(url, screenshotQuery(url, requestOptions), { track }),
    [capture, options]
  )

  const browser = useBrowserNavigation({
    firstUrl: FIRST_URL,
    defaultHistory: DEFAULT_HISTORY,
    load: fetchScreenshot,
    hasNerdStats: Boolean(hero.nerdStats),
    detailsPending: hero.isLoading
  })

  const snippets = useMemo(
    () => mqlCode(browser.currentUrl, screenshotParams(options)),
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
            <HeroWindow
              browser={browser}
              hero={hero}
              apiUrl={apiUrl}
              snippets={snippets}
              prompt={prompt}
            >
              {frame => (
                <Viewport {...frame} {...image} isFullPage={options.fullPage} />
              )}
            </HeroWindow>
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
