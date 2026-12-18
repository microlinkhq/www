import React, { useEffect, useMemo, useRef, useState } from 'react'
import { agentUrlPrompt } from 'helpers/agent-prompt'
import { useBrowserNavigation } from 'components/hook/use-browser-navigation'
import { useOptionToggles } from 'components/hook/use-option-toggles'
import { BrowserToolbar } from 'components/patterns/BrowserToolbar/BrowserToolbar'
import { BrowserWindow } from 'components/patterns/BrowserToolbar/BrowserWindow'
import { BrowserHero } from 'components/patterns/BrowserHero/BrowserHero'
import { OptionToggles } from 'components/patterns/OptionToggles/OptionToggles'
import SAVED_LOGO from './saved-logo.json'
import { LOGO_TOGGLES, logoQuery } from './logo-options'
import { HERO } from '../shared'
import { logoSnippets, useFetchLogo } from './use-fetch-logo'
import { Viewport } from './viewport'

const DEFAULT_HISTORY = [
  SAVED_LOGO.url,
  'https://stripe.com',
  'https://github.com',
  'https://www.spotify.com'
]

export const Hero = () => {
  const [result, setResult] = useState(SAVED_LOGO)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState(null)
  const [nerdStats, setNerdStats] = useState(null)
  const abortRef = useRef(null)

  const [options, handleToggle] = useOptionToggles({
    toggles: LOGO_TOGGLES,
    product: 'logo',
    onChange: nextOptions =>
      fetchLogo(browser.currentUrl, { options: nextOptions })
  })

  const fetchLogo = useFetchLogo({
    abortRef,
    setIsLoading,
    setError,
    setResult,
    setNerdStats,
    options
  })

  useEffect(() => () => abortRef.current?.abort(), [])

  const browser = useBrowserNavigation({
    firstUrl: SAVED_LOGO.url,
    defaultHistory: DEFAULT_HISTORY,
    load: fetchLogo,
    hasNerdStats: Boolean(nerdStats?.stats),
    detailsPending: isLoading
  })

  const snippets = useMemo(
    () => logoSnippets(browser.currentUrl, options),
    [browser.currentUrl, options]
  )
  const prompt = agentUrlPrompt('logo', browser.currentUrl)
  const apiUrl = `https://api.microlink.io?${logoQuery(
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
          withPalette={options.palette}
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
        label='Logo options'
        toggles={LOGO_TOGGLES}
        values={options}
        onToggle={handleToggle}
      />
    </BrowserHero>
  )
}
