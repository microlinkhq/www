import { useCallback } from 'react'
import {
  extractNerdStats,
  buildSdkQuery
} from 'components/patterns/NerdStats/NerdStats'
import { normalizeApiError } from 'helpers/api-error'
import { fetchApi } from 'helpers/api-fetch'
import { trackEvent } from 'helpers/gtag'

export const useFetchMarkdown = ({
  onRequestTiming,
  abortRef,
  setIsLoading,
  setError,
  setOutput
}) =>
  useCallback(
    async (url, { track } = {}) => {
      if (track) trackEvent('demo submit', { product: 'markdown' })
      if (abortRef.current) abortRef.current.abort()
      const controller = new window.AbortController()
      abortRef.current = controller

      setIsLoading(true)
      setError(null)
      setOutput(current =>
        current.url === url ? current : { url, markdown: '' }
      )

      const t0 = Date.now()

      try {
        const { res, json } = await fetchApi(
          `url=${encodeURIComponent(
            url
          )}&data.markdown.attr=markdown&meta=false`,
          { signal: controller.signal }
        )
        if (controller.signal.aborted) return
        const elapsedMs = Date.now() - t0

        if (!res.ok) {
          setError(normalizeApiError(json, res))
          return
        }

        onRequestTiming?.(elapsedMs, url)

        const md = json?.data?.markdown || ''
        setOutput({
          url,
          markdown: typeof md === 'string' ? md : JSON.stringify(md),
          nerdStats: extractNerdStats(res.headers),
          nerdQuery: buildSdkQuery(url, {
            data: { markdown: { attr: 'markdown' } },
            meta: false
          }),
          nerdResponse: JSON.stringify(json.data, null, 2)
        })
      } catch (err) {
        if (err.name !== 'AbortError' && !controller.signal.aborted) {
          setError(normalizeApiError.fromNetwork(err))
        }
      } finally {
        if (!controller.signal.aborted) setIsLoading(false)
      }
    },
    [onRequestTiming, abortRef, setIsLoading, setError, setOutput]
  )
