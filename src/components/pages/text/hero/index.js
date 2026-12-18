import React, { useMemo } from 'react'
import { agentUrlPrompt } from 'helpers/agent-prompt'
import { useBrowserNavigation } from 'components/hook/use-browser-navigation'
import { useOptionToggles } from 'components/hook/use-option-toggles'
import { useStreamedContent } from 'components/hook/use-streamed-content'
import { BrowserToolbar } from 'components/patterns/BrowserToolbar/BrowserToolbar'
import { BrowserWindow } from 'components/patterns/BrowserToolbar/BrowserWindow'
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
  const { result, isLoading, error, nerdStats, request } =
    useHeroState(SAVED_RESULT)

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
      <BrowserWindow onClick={browser.handleWindowClick}>
        <BrowserToolbar
          {...browser.toolbar}
          apiUrl={apiUrl}
          content={{
            headers: nerdStats?.stats,
            snippets,
            prompt,
            response: nerdStats?.response
          }}
        />
        <Viewport
          content={displayedContent}
          stats={stats}
          isLoading={isLoading}
          details={browser.details}
          nerdStats={nerdStats}
          snippets={snippets}
          prompt={prompt}
          error={error}
          setError={request.setError}
        />
      </BrowserWindow>
      <OptionToggles
        label='Text options'
        toggles={TEXT_TOGGLES}
        values={options}
        onToggle={handleToggle}
      />
    </BrowserHero>
  )
}
