import React, { useEffect, useMemo, useRef, useState } from 'react'
import { useBrowserNavigation } from 'components/hook/use-browser-navigation'
import { useSavedResult } from 'components/hook/use-saved-result'
import { ApiFooter } from 'components/patterns/BrowserToolbar/ApiFooter'
import { BrowserToolbar } from 'components/patterns/BrowserToolbar/BrowserToolbar'
import { BrowserWindow } from 'components/patterns/BrowserToolbar/BrowserWindow'
import { SAVED_EXAMPLE } from '../saved-example'
import { DEFAULT_HISTORY } from './history'
import { Viewport } from './viewport'
import { pdfQuery, pdfSnippets, useFetchPdf } from './use-fetch-pdf'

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

  const fetchPdf = useFetchPdf({
    onRequestTiming,
    abortRef,
    hasPdfRef,
    imgKeyRef,
    awaitingSrcRef,
    setIsLoading,
    setError,
    setPdfSrc: setFromResult,
    setNerdStats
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
    () => pdfSnippets(browser.currentUrl),
    [browser.currentUrl]
  )
  const apiUrl = `https://api.microlink.io?${pdfQuery(browser.currentUrl)}`

  return (
    <BrowserWindow onClick={browser.handleWindowClick}>
      <BrowserToolbar
        {...browser.toolbar}
        apiUrl={apiUrl}
        content={{
          stats: nerdStats?.stats,
          snippets,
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
        error={error}
        setError={setError}
      />
      <ApiFooter apiUrl={apiUrl} product='pdf' />
    </BrowserWindow>
  )
}
