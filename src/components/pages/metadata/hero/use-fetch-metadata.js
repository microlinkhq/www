import { useCallback } from 'react'
import { responseHeaders } from 'helpers/response-headers'
import { mqlCode } from 'helpers/mql-code'
import { normalizeApiError } from 'helpers/api-error'
import { fetchApi } from 'helpers/api-fetch'
import { trackEvent } from 'helpers/gtag'
import { metadataParams, metadataQuery } from './metadata-options'

export const metadataSnippets = (url, options) =>
  mqlCode(url, { ...metadataParams(options), sdkMethod: 'metadata' })

export const useFetchMetadata = ({
  onRequestTiming,
  onUrlChange,
  onDataChange,
  abortRef,
  setIsLoading,
  setError,
  setMetaData,
  setNerdStats,
  options
}) =>
  useCallback(
    async (url, { track, options: requestOptions = options } = {}) => {
      if (track) trackEvent('demo submit', { product: 'metadata' })
      if (abortRef.current) abortRef.current.abort()
      const controller = new window.AbortController()
      abortRef.current = controller

      setIsLoading(true)
      setError(null)
      setNerdStats(null)

      const t0 = Date.now()

      try {
        const { res, json } = await fetchApi(
          metadataQuery(url, requestOptions),
          {
            signal: controller.signal
          }
        )
        if (controller.signal.aborted) return
        const elapsedMs = Date.now() - t0

        if (!res.ok) {
          setError(normalizeApiError(json, res))
          return
        }

        onRequestTiming?.(elapsedMs, url)

        const data = json?.data
        if (data) {
          setMetaData(data)
          setNerdStats({
            stats: responseHeaders(res.headers),
            response: JSON.stringify(data, null, 2)
          })
          onUrlChange?.(url)
          onDataChange?.(data)
        }
      } catch (err) {
        if (err.name !== 'AbortError' && !controller.signal.aborted) {
          setError(normalizeApiError.fromNetwork(err))
        }
      } finally {
        if (!controller.signal.aborted) setIsLoading(false)
      }
    },
    [
      onRequestTiming,
      onUrlChange,
      onDataChange,
      abortRef,
      setIsLoading,
      setError,
      setMetaData,
      setNerdStats,
      options
    ]
  )
