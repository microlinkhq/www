import { useCallback } from 'react'
import { responseHeaders } from 'helpers/response-headers'
import { mqlCode } from 'helpers/mql-code'
import { normalizeApiError } from 'helpers/api-error'
import { fetchApi } from 'helpers/api-fetch'
import { trackEvent } from 'helpers/gtag'
import { pdfParams, pdfQuery } from './pdf-options'

export const pdfSnippets = (url, options) =>
  mqlCode(url, pdfParams(url, options))

export const useFetchPdf = ({
  onRequestTiming,
  abortRef,
  hasPdfRef,
  imgKeyRef,
  awaitingSrcRef,
  setIsLoading,
  setError,
  setPdfSrc,
  setNerdStats,
  options
}) =>
  useCallback(
    async (url, { track, options: requestOptions = options } = {}) => {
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
        const { res, json } = await fetchApi(pdfQuery(url, requestOptions), {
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
            stats: responseHeaders(res.headers),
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
      setNerdStats,
      options
    ]
  )
