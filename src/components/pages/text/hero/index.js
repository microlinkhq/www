import React, { useMemo } from 'react'
import { agentUrlPrompt } from 'helpers/agent-prompt'
import { useBrowserNavigation } from 'components/hook/use-browser-navigation'
import { useOptionToggles } from 'components/hook/use-option-toggles'
import { useStreamedContent } from 'components/hook/use-streamed-content'
import { HeroWindow } from 'components/patterns/BrowserHero/HeroWindow'
import { BrowserHero } from 'components/patterns/BrowserHero/BrowserHero'
import { useHeroState } from 'components/patterns/BrowserHero/use-hero-state'
import { OptionToggles } from 'components/patterns/OptionToggles/OptionToggles'
import SAVED_TEXT from './saved-text.json'
import { TEXT_TOGGLES, itemNoun, textQuery } from './text-options'
import { joinParagraphs, textParagraphs, textStats } from './text-body'
import { HERO } from '../shared'
import { textSnippets, useFetchText } from './use-fetch-text'
import { Viewport } from './viewport'

const DEFAULT_HISTORY = [
  SAVED_TEXT.url,
  'https://paulgraham.com/greatwork.html',
  'https://en.wikipedia.org/wiki/Plain_text',
  'https://react.dev/learn'
]

const SAVED_RESULT = {
  url: SAVED_TEXT.url,
  paragraphs: textParagraphs(SAVED_TEXT.text),
  noun: itemNoun()
}

export const Hero = () => {
  const hero = useHeroState(SAVED_RESULT)
  const { result, isLoading, nerdStats, request } = hero

  const content = useMemo(
    () => joinParagraphs(result.paragraphs),
    [result.paragraphs]
  )
  const stats = useMemo(
    () => textStats(result.paragraphs, result.noun),
    [result.paragraphs, result.noun]
  )
  const { displayedContent } = useStreamedContent(content)

  const [options, handleToggle] = useOptionToggles({
    toggles: TEXT_TOGGLES,
    product: 'text',
    onChange: nextOptions =>
      fetchText(browser.currentUrl, { options: nextOptions })
  })

  const fetchText = useFetchText({ ...request, options })

  const browser = useBrowserNavigation({
    firstUrl: SAVED_TEXT.url,
    defaultHistory: DEFAULT_HISTORY,
    load: fetchText,
    hasNerdStats: Boolean(nerdStats?.stats),
    detailsPending: isLoading
  })

  const snippets = useMemo(
    () => textSnippets(browser.currentUrl, options),
    [browser.currentUrl, options]
  )
  const prompt = agentUrlPrompt('text', browser.currentUrl)
  const apiUrl = `https://api.microlink.io?${textQuery(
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
        {frame => (
          <Viewport {...frame} content={displayedContent} stats={stats} />
        )}
      </HeroWindow>
      <OptionToggles
        label='Text options'
        toggles={TEXT_TOGGLES}
        values={options}
        onToggle={handleToggle}
      />
    </BrowserHero>
  )
}
