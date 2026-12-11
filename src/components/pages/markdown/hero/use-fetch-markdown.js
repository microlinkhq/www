import { useCallback } from 'react'
import { responseHeaders } from 'helpers/response-headers'
import { mqlCode } from 'helpers/mql-code'
import { normalizeApiError } from 'helpers/api-error'
import { fetchApi } from 'helpers/api-fetch'
import { trackEvent } from 'helpers/gtag'
import {
  markdownParameter,
  markdownQueryFlags,
  markdownText
} from './markdown-options'

export const markdownSnippets = (url, options) =>
  mqlCode(url, { markdown: markdownParameter(options), meta: false })

export const markdownQuery = (url, options) =>
  `${markdownQueryFlags(options)}&meta=false&url=${encodeURIComponent(url)}`

export const useFetchMarkdown = ({
  onRequestTiming,
  abortRef,
  setIsLoading,
  setError,
  setOutput,
  options
}) =>
  useCallback(
    async (url, { track, options: requestOptions = options } = {}) => {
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
          markdownQuery(url, requestOptions),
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

        setOutput({
          url,
          markdown: markdownText(json?.data?.markdown || ''),
          nerdStats: responseHeaders(res.headers),
          nerdResponse: JSON.stringify(json.data, null, 2)
        })
      } catch (err) {
        if (!controller.signal.aborted) {
          setError(normalizeApiError.fromNetwork(err))
        }
      } finally {
        if (!controller.signal.aborted) setIsLoading(false)
      }
    },
    [onRequestTiming, abortRef, setIsLoading, setError, setOutput, options]
  )
