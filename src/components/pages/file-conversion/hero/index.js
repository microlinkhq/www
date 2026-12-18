import React, { useCallback, useMemo, useState } from 'react'
import { agentUrlPrompt } from 'helpers/agent-prompt'
import { trackEvent } from 'helpers/gtag'
import { useBrowserNavigation } from 'components/hook/use-browser-navigation'
import { useOptionToggles } from 'components/hook/use-option-toggles'
import { tabNeedsResponse } from 'helpers/browser-tabs'
import { BrowserToolbar } from 'components/patterns/BrowserToolbar/BrowserToolbar'
import { BrowserWindow } from 'components/patterns/BrowserToolbar/BrowserWindow'
import { BrowserHero } from 'components/patterns/BrowserHero/BrowserHero'
import { cancelRequest } from 'components/patterns/BrowserHero/use-hero-request'
import { useHeroState } from 'components/patterns/BrowserHero/use-hero-state'
import {
  CONVERSION_TOGGLES,
  DEFAULT_FORMAT,
  SAMPLES,
  conversionQuery,
  formatFor,
  isSavedRequest,
  sampleFor,
  urlForFormat
} from './conversion-options'
import { savedResultOf } from './conversion-result'
import { HERO } from '../shared'
import { conversionSnippets, useFetchConversion } from './use-fetch-conversion'
import { ConversionControls } from './controls'
import { Viewport } from './viewport'

const PRODUCT = 'file-conversion'

const FIRST_URL = sampleFor(DEFAULT_FORMAT).url

const DEFAULT_HISTORY = SAMPLES.map(({ url }) => url)

export const Hero = () => {
  const [format, setFormat] = useState(DEFAULT_FORMAT)
  const { result, isLoading, error, nerdStats, request } = useHeroState(() =>
    savedResultOf(FIRST_URL)
  )

  const [options, handleToggle] = useOptionToggles({
    toggles: CONVERSION_TOGGLES,
    product: PRODUCT,
    onChange: nextOptions =>
      load(browser.currentUrl, {
        options: nextOptions,
        needsResponseDetails: tabNeedsResponse(browser.details.activeTab)
      })
  })

  const fetchConversion = useFetchConversion(request)

  const { abortRef, setResult, setError, setNerdStats, setIsLoading } = request

  const showSaved = useCallback(
    url => {
      cancelRequest({ abortRef, setIsLoading, setError, setNerdStats })
      setResult(savedResultOf(url))
    },
    [abortRef, setResult, setError, setNerdStats, setIsLoading]
  )

  const load = useCallback(
    (
      url,
      {
        track,
        needsResponseDetails,
        format: requestedFormat = format,
        options: requestedOptions = options
      } = {}
    ) => {
      const nextFormat = formatFor(url, requestedFormat)
      setFormat(nextFormat)
      if (
        !needsResponseDetails &&
        isSavedRequest(url, nextFormat, requestedOptions)
      ) {
        return showSaved(url)
      }
      fetchConversion(url, {
        track,
        format: nextFormat,
        options: requestedOptions
      })
    },
    [format, options, showSaved, fetchConversion]
  )

  const browser = useBrowserNavigation({
    firstUrl: FIRST_URL,
    defaultHistory: DEFAULT_HISTORY,
    load,
    hasNerdStats: Boolean(nerdStats?.stats),
    detailsPending: isLoading
  })

  const handleFormat = nextFormat => {
    if (nextFormat === format) return
    trackEvent('demo option', {
      product: PRODUCT,
      option: 'format',
      value: nextFormat
    })
    const nextUrl = urlForFormat(browser.currentUrl, nextFormat)
    if (nextUrl !== browser.currentUrl) {
      return browser.toolbar.handleHistoryClick(nextUrl)
    }
    load(nextUrl, { format: nextFormat })
  }

  const snippets = useMemo(
    () => conversionSnippets(browser.currentUrl, format, options),
    [browser.currentUrl, format, options]
  )
  const prompt = agentUrlPrompt(format, browser.currentUrl)
  const apiUrl = `https://api.microlink.io?${conversionQuery(
    browser.currentUrl,
    format,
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
          setError={request.setError}
        />
      </BrowserWindow>
      <ConversionControls
        format={format}
        onFormat={handleFormat}
        options={options}
        onToggle={handleToggle}
      />
    </BrowserHero>
  )
}
