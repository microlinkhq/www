import React, { useCallback, useMemo } from 'react'
import { agentUrlPrompt } from 'helpers/agent-prompt'
import { mqlCode } from 'helpers/mql-code'
import { useBrowserNavigation } from 'components/hook/use-browser-navigation'
import { HeroWindow } from 'components/patterns/BrowserHero/HeroWindow'
import { DemoBox } from 'components/patterns/BrowserHero/DemoBox'
import { HeroFrame } from 'components/patterns/BrowserHero/HeroFrame'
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

export const Hero = function Hero ({ onRequestTiming }) {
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
    hasNerdStats: Boolean(hero.nerdStats?.stats),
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
    <HeroFrame intro={<HeroIntro />} demoMinWidth={null}>
      <DemoBox inline>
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
      </DemoBox>
    </HeroFrame>
  )
}
