import React, { useMemo, useRef } from 'react'
import { agentUrlPrompt } from 'helpers/agent-prompt'
import { useBrowserNavigation } from 'components/hook/use-browser-navigation'
import { useSavedResult } from 'components/hook/use-saved-result'
import { HeroWindow } from 'components/patterns/BrowserHero/HeroWindow'
import { useHeroState } from 'components/patterns/BrowserHero/use-hero-state'
import { SAVED_EXAMPLE } from '../saved-example'
import { DEFAULT_HISTORY } from './history'
import { Viewport } from './viewport'
import { pdfSnippets, useFetchPdf } from './use-fetch-pdf'
import { useOptionToggles } from 'components/hook/use-option-toggles'
import { OptionToggles } from 'components/patterns/OptionToggles/OptionToggles'
import { PDF_TOGGLES, pdfQuery } from './pdf-options'

export const PdfBrowser = ({ onRequestTiming }) => {
  const hero = useHeroState(SAVED_EXAMPLE.pdfUrl)
  const { result, isLoading, nerdStats, request } = hero
  const imgKeyRef = useRef(0)
  const awaitingSrcRef = useRef(null)

  const { isSaved, setFromResult } = useSavedResult(request.setResult)

  const [options, handleToggle] = useOptionToggles({
    toggles: PDF_TOGGLES,
    product: 'pdf',
    onChange: nextOptions =>
      fetchPdf(browser.currentUrl, { options: nextOptions })
  })

  const fetchPdf = useFetchPdf({
    ...request,
    onRequestTiming,
    imgKeyRef,
    awaitingSrcRef,
    setPdfSrc: setFromResult,
    options
  })

  const browser = useBrowserNavigation({
    firstUrl: SAVED_EXAMPLE.url,
    defaultHistory: DEFAULT_HISTORY,
    load: fetchPdf,
    hasNerdStats: Boolean(nerdStats?.stats),
    detailsPending: isLoading
  })

  const snippets = useMemo(
    () => pdfSnippets(browser.currentUrl, options),
    [browser.currentUrl, options]
  )
  const prompt = agentUrlPrompt('pdf', browser.currentUrl)
  const apiUrl = `https://api.microlink.io?${pdfQuery(
    browser.currentUrl,
    options
  )}`

  return (
    <>
      <HeroWindow
        browser={browser}
        hero={hero}
        apiUrl={apiUrl}
        snippets={snippets}
        prompt={prompt}
      >
        {frame => (
          <Viewport
            {...frame}
            pdfSrc={result}
            isSaved={isSaved}
            imgKeyRef={imgKeyRef}
            awaitingSrcRef={awaitingSrcRef}
            setIsLoading={request.setIsLoading}
          />
        )}
      </HeroWindow>
      <OptionToggles
        label='PDF options'
        toggles={PDF_TOGGLES}
        values={options}
        onToggle={handleToggle}
      />
    </>
  )
}
