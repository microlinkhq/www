import { useCallback } from 'react'
import {
  buildSdkQuery,
  extractNerdStats
} from 'components/patterns/NerdStats/NerdStats'
import { normalizeApiError } from 'helpers/api-error'
import { fetchApi } from 'helpers/api-fetch'
import { trackEvent } from 'helpers/gtag'
import { SCALED_URLS } from './history'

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
        const scale = SCALED_URLS.includes(url)
        const { res, json } = await fetchApi(
          `url=${encodeURIComponent(url)}&pdf` + (scale ? '&scale=1.2' : ''),
          { signal: controller.signal }
        )
        const elapsedMs = Date.now() - t0

        if (!res.ok) {
          if (!controller.signal.aborted) setError(normalizeApiError(json, res))
          return
        }

        onRequestTiming?.(elapsedMs, url)

        setNerdStats({
          stats: extractNerdStats(res.headers),
          query: buildSdkQuery(
            url,
            scale ? { pdf: true, scale: 1.2 } : { pdf: true }
          ),
          response: JSON.stringify(json.data, null, 2)
        })

        const src = json?.data?.pdf?.url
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
