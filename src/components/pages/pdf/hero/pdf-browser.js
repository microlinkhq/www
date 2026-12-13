import React, { useEffect, useMemo, useRef, useState } from 'react'
import { agentUrlPrompt } from 'helpers/agent-prompt'
import { useBrowserNavigation } from 'components/hook/use-browser-navigation'
import { useSavedResult } from 'components/hook/use-saved-result'
import { BrowserToolbar } from 'components/patterns/BrowserToolbar/BrowserToolbar'
import { BrowserWindow } from 'components/patterns/BrowserToolbar/BrowserWindow'
import { SAVED_EXAMPLE } from '../saved-example'
import { DEFAULT_HISTORY } from './history'
import { Viewport } from './viewport'
import { pdfSnippets, useFetchPdf } from './use-fetch-pdf'
import { useOptionToggles } from 'components/hook/use-option-toggles'
import { OptionToggles } from 'components/patterns/OptionToggles/OptionToggles'
import { PDF_TOGGLES, pdfQuery } from './pdf-options'

export const PdfBrowser = ({ onRequestTiming }) => {
  const [pdfSrc, setPdfSrc] = useState(SAVED_EXAMPLE.pdfUrl)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState(null)
  const [nerdStats, setNerdStats] = useState(null)
  const abortRef = useRef(null)
  const hasPdfRef = useRef(false)
  const imgKeyRef = useRef(0)
  const awaitingSrcRef = useRef(null)

  const { isSaved, setFromResult } = useSavedResult(setPdfSrc)

  const [options, handleToggle] = useOptionToggles({
    toggles: PDF_TOGGLES,
    product: 'pdf',
    onChange: nextOptions =>
      fetchPdf(browser.currentUrl, { options: nextOptions })
  })

  const fetchPdf = useFetchPdf({
    onRequestTiming,
    abortRef,
    hasPdfRef,
    imgKeyRef,
    awaitingSrcRef,
    setIsLoading,
    setError,
    setPdfSrc: setFromResult,
    setNerdStats,
    options
  })

  useEffect(() => () => abortRef.current?.abort(), [])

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
          pdfSrc={pdfSrc}
          isSaved={isSaved}
          imgKeyRef={imgKeyRef}
          awaitingSrcRef={awaitingSrcRef}
          setIsLoading={setIsLoading}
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
        label='PDF options'
        toggles={PDF_TOGGLES}
        values={options}
        onToggle={handleToggle}
      />
    </>
  )
}
