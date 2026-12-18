import React, { useEffect, useMemo, useRef, useState } from 'react'
import { agentUrlPrompt } from 'helpers/agent-prompt'
import { useBrowserNavigation } from 'components/hook/use-browser-navigation'
import { useOptionToggles } from 'components/hook/use-option-toggles'
import { BrowserToolbar } from 'components/patterns/BrowserToolbar/BrowserToolbar'
import { BrowserWindow } from 'components/patterns/BrowserToolbar/BrowserWindow'
import { BrowserHero } from 'components/patterns/BrowserHero/BrowserHero'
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
  const [result, setResult] = useState(SAVED_HTML)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState(null)
  const [nerdStats, setNerdStats] = useState(null)
  const abortRef = useRef(null)

  const [options, handleToggle] = useOptionToggles({
    toggles: HTML_TOGGLES,
    product: 'html',
    onChange: nextOptions =>
      fetchHtml(browser.currentUrl, { options: nextOptions })
  })

  const fetchHtml = useFetchHtml({
    abortRef,
    setIsLoading,
    setError,
    setResult,
    setNerdStats,
    options
  })

  useEffect(() => () => abortRef.current?.abort(), [])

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
          result={result}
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
        label='HTML options'
        toggles={HTML_TOGGLES}
        values={options}
        onToggle={handleToggle}
      />
    </BrowserHero>
  )
}
