import React, { useEffect, useMemo, useRef, useState } from 'react'
import { agentUrlPrompt } from 'helpers/agent-prompt'
import { useBrowserNavigation } from 'components/hook/use-browser-navigation'
import { useOptionToggles } from 'components/hook/use-option-toggles'
import { useStreamedContent } from 'components/hook/use-streamed-content'
import { BrowserToolbar } from 'components/patterns/BrowserToolbar/BrowserToolbar'
import { BrowserWindow } from 'components/patterns/BrowserToolbar/BrowserWindow'
import { BrowserHero } from 'components/patterns/BrowserHero/BrowserHero'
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
  const [result, setResult] = useState(SAVED_RESULT)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState(null)
  const [nerdStats, setNerdStats] = useState(null)
  const abortRef = useRef(null)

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

  const fetchText = useFetchText({
    abortRef,
    setIsLoading,
    setError,
    setResult,
    setNerdStats,
    options
  })

  useEffect(() => () => abortRef.current?.abort(), [])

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
          setError={setError}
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
