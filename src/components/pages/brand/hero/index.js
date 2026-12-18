import React, { useEffect, useMemo, useRef, useState } from 'react'
import { agentUrlPrompt } from 'helpers/agent-prompt'
import { useBrowserNavigation } from 'components/hook/use-browser-navigation'
import { useOptionToggles } from 'components/hook/use-option-toggles'
import { BrowserToolbar } from 'components/patterns/BrowserToolbar/BrowserToolbar'
import { BrowserWindow } from 'components/patterns/BrowserToolbar/BrowserWindow'
import { BrowserHero } from 'components/patterns/BrowserHero/BrowserHero'
import { OptionToggles } from 'components/patterns/OptionToggles/OptionToggles'
import SAVED_BRAND from './saved-brand.json'
import {
  BRAND_TOGGLES,
  DEFAULT_VALUES,
  brandQuery,
  selectedGroups
} from './brand-options'
import { HERO } from '../shared'
import { brandSnippets, useFetchBrand } from './use-fetch-brand'
import { Viewport } from './viewport'

const DEFAULT_HISTORY = [
  SAVED_BRAND.url,
  'https://linear.app',
  'https://vercel.com',
  'https://www.notion.com'
]

const SAVED_RESULT = {
  ...SAVED_BRAND,
  groups: selectedGroups(DEFAULT_VALUES)
}

export const Hero = () => {
  const [result, setResult] = useState(SAVED_RESULT)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState(null)
  const [nerdStats, setNerdStats] = useState(null)
  const abortRef = useRef(null)

  const [options, handleToggle] = useOptionToggles({
    toggles: BRAND_TOGGLES,
    product: 'brand',
    onChange: nextOptions => {
      if (selectedGroups(nextOptions).length === 0) return
      fetchBrand(browser.currentUrl, { options: nextOptions })
    }
  })

  const fetchBrand = useFetchBrand({
    abortRef,
    setIsLoading,
    setError,
    setResult,
    setNerdStats,
    options
  })

  useEffect(() => () => abortRef.current?.abort(), [])

  const browser = useBrowserNavigation({
    firstUrl: SAVED_BRAND.url,
    defaultHistory: DEFAULT_HISTORY,
    load: fetchBrand,
    hasNerdStats: Boolean(nerdStats?.stats),
    detailsPending: isLoading
  })

  const snippets = useMemo(
    () => brandSnippets(browser.currentUrl, options),
    [browser.currentUrl, options]
  )
  const prompt = agentUrlPrompt('brand', browser.currentUrl)
  const apiUrl = `https://api.microlink.io?${brandQuery(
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
          groups={selectedGroups(options)}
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
        label='Brand options'
        toggles={BRAND_TOGGLES}
        values={options}
        onToggle={handleToggle}
      />
    </BrowserHero>
  )
}
