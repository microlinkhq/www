import React, { useCallback, useMemo } from 'react'
import { agentUrlPrompt } from 'helpers/agent-prompt'
import { mqlCode } from 'helpers/mql-code'
import { theme } from 'theme'
import Box from 'components/elements/Box'
import { useBrowserNavigation } from 'components/hook/use-browser-navigation'
import { HeroWindow } from 'components/patterns/BrowserHero/HeroWindow'
import { DEFAULT_HISTORY, FIRST_URL, useCapture } from '../../use-capture'
import { Viewport } from './viewport'

const ScreenshotDemo = ({ onRequestTiming, alt = 'Website screenshot' }) => {
  const { hero, image, capture } = useCapture(onRequestTiming)

  const fetchScreenshot = useCallback(
    (url, { track } = {}) =>
      capture(url, `url=${encodeURIComponent(url)}&screenshot`, { track }),
    [capture]
  )

  const browser = useBrowserNavigation({
    firstUrl: FIRST_URL,
    defaultHistory: DEFAULT_HISTORY,
    load: fetchScreenshot,
    hasNerdStats: Boolean(hero.nerdStats),
    detailsPending: hero.isLoading
  })

  const snippets = useMemo(
    () => mqlCode(browser.currentUrl, { screenshot: true }),
    [browser.currentUrl]
  )
  const prompt = agentUrlPrompt('screenshot', browser.currentUrl)
  const apiUrl = `https://api.microlink.io?screenshot&url=${encodeURIComponent(
    browser.currentUrl
  )}`

  return (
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
        {frame => <Viewport {...frame} {...image} alt={alt} />}
      </HeroWindow>
    </Box>
  )
}

export default ScreenshotDemo
