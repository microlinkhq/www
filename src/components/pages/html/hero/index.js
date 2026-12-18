import React, { useMemo } from 'react'
import { agentUrlPrompt } from 'helpers/agent-prompt'
import { useBrowserNavigation } from 'components/hook/use-browser-navigation'
import { useOptionToggles } from 'components/hook/use-option-toggles'
import { HeroWindow } from 'components/patterns/BrowserHero/HeroWindow'
import { BrowserHero } from 'components/patterns/BrowserHero/BrowserHero'
import { useHeroState } from 'components/patterns/BrowserHero/use-hero-state'
import { OptionToggles } from 'components/patterns/OptionToggles/OptionToggles'
import SAVED_HTML from './saved-html.json'
import { HTML_TOGGLES, htmlQuery } from './html-options'
import { HERO } from '../shared'
import { htmlSnippets, useFetchHtml } from './use-fetch-html'
import { Viewport } from './viewport'

const DEFAULT_HISTORY = [
  SAVED_HTML.url,
  'https://linear.app',
  'https://react.dev',
  'https://stripe.com'
]

export const Hero = () => {
  const hero = useHeroState(SAVED_HTML)
  const { result, isLoading, nerdStats, request } = hero

  const [options, handleToggle] = useOptionToggles({
    toggles: HTML_TOGGLES,
    product: 'html',
    onChange: nextOptions =>
      fetchHtml(browser.currentUrl, { options: nextOptions })
  })

  const fetchHtml = useFetchHtml({ ...request, options })

  const browser = useBrowserNavigation({
    firstUrl: SAVED_HTML.url,
    defaultHistory: DEFAULT_HISTORY,
    load: fetchHtml,
    hasNerdStats: Boolean(nerdStats?.stats),
    detailsPending: isLoading
  })

  const snippets = useMemo(
    () => htmlSnippets(browser.currentUrl, options),
    [browser.currentUrl, options]
  )
  const prompt = agentUrlPrompt('html', browser.currentUrl)
  const apiUrl = `https://api.microlink.io?${htmlQuery(
    browser.currentUrl,
    options
  )}`

  return (
    <BrowserHero intro={HERO}>
      <HeroWindow
        browser={browser}
        hero={hero}
        apiUrl={apiUrl}
        snippets={snippets}
        prompt={prompt}
      >
        {frame => <Viewport {...frame} result={result} />}
      </HeroWindow>
      <OptionToggles
        label='HTML options'
        toggles={HTML_TOGGLES}
        values={options}
        onToggle={handleToggle}
      />
    </BrowserHero>
  )
}
