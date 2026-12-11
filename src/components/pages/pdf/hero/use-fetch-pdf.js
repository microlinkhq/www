import { useCallback } from 'react'
import { extractNerdStats } from 'components/patterns/NerdStats/NerdStats'
import { mqlCode } from 'helpers/mql-code'
import { normalizeApiError } from 'helpers/api-error'
import { fetchApi } from 'helpers/api-fetch'
import { trackEvent } from 'helpers/gtag'
import { SCALED_URLS } from './history'

const PDF_SCALE = 1.2

export const pdfSnippets = url => mqlCode(url, pdfOptions(url))

const pdfOptions = url =>
  SCALED_URLS.includes(url) ? { pdf: true, scale: PDF_SCALE } : { pdf: true }

export const pdfQuery = url => {
  const { scale } = pdfOptions(url)
  return `url=${encodeURIComponent(url)}&pdf` + (scale ? `&scale=${scale}` : '')
}

export const useFetchPdf = ({
  onRequestTiming,
  abortRef,
  hasPdfRef,
  imgKeyRef,
  awaitingSrcRef,
  setIsLoading,
  setError,
  setPdfSrc,
  setNerdStats
}) =>
  useCallback(
    async (url, { track } = {}) => {
      if (track) trackEvent('demo submit', { product: 'pdf' })
      if (abortRef.current) abortRef.current.abort()
      const controller = new window.AbortController()
      abortRef.current = controller

      awaitingSrcRef.current = null
      setIsLoading(true)
      setError(null)
      setNerdStats(null)

      const t0 = Date.now()

      let waitForPdfRender = false
      try {
        const { res, json } = await fetchApi(pdfQuery(url), {
          signal: controller.signal
        })
        if (controller.signal.aborted) return
        const elapsedMs = Date.now() - t0

        if (!res.ok) {
          setError(normalizeApiError(json, res))
          return
        }

        onRequestTiming?.(elapsedMs, url)

        const data = json?.data
        if (data) {
          setNerdStats({
            stats: extractNerdStats(res.headers),
            response: JSON.stringify(data, null, 2)
          })
        }

        const src = data?.pdf?.url
        if (src) {
          awaitingSrcRef.current = src
          hasPdfRef.current = true
          imgKeyRef.current += 1
          setPdfSrc(src)
          waitForPdfRender = true
        }
      } catch (err) {
        if (err.name !== 'AbortError' && !controller.signal.aborted) {
          setError(normalizeApiError.fromNetwork(err))
        }
      } finally {
        if (!waitForPdfRender && !controller.signal.aborted) {
          setIsLoading(false)
        }
      }
    },
    [
      onRequestTiming,
      abortRef,
      hasPdfRef,
      imgKeyRef,
      awaitingSrcRef,
      setIsLoading,
      setError,
      setPdfSrc,
      setNerdStats
    ]
  )
