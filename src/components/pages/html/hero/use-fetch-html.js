import { useCallback } from 'react'
import { responseHeaders } from 'helpers/response-headers'
import { mqlCode } from 'helpers/mql-code'
import { normalizeApiError } from 'helpers/api-error'
import { fetchApi } from 'helpers/api-fetch'
import { trackEvent } from 'helpers/gtag'
import { htmlParams, htmlQuery } from './html-options'
import { toHtmlResult } from './html-source'

const UNREADABLE_MESSAGE = 'The response could not be read. Try again.'

export const htmlSnippets = (url, options) => mqlCode(url, htmlParams(options))

export const useFetchHtml = ({
  abortRef,
  setIsLoading,
  setError,
  setResult,
  setNerdStats,
  options
}) =>
  useCallback(
    async (url, { track, options: requestOptions = options } = {}) => {
      if (track) trackEvent('demo submit', { product: 'html' })
      if (abortRef.current) abortRef.current.abort()
      const controller = new window.AbortController()
      abortRef.current = controller

      setIsLoading(true)
      setError(null)
      setNerdStats(null)

      try {
        const { res, json } = await fetchApi(htmlQuery(url, requestOptions), {
          signal: controller.signal
        })
        if (controller.signal.aborted) return

        if (!res.ok) {
          setError(normalizeApiError(json, res))
          return
        }

        if (!json?.data) throw new Error(UNREADABLE_MESSAGE)

        setResult(toHtmlResult(url, json.data.html))
        setNerdStats({
          stats: responseHeaders(res.headers),
          response: JSON.stringify(json.data, null, 2)
        })
      } catch (err) {
        if (err.name !== 'AbortError' && !controller.signal.aborted) {
          setError(normalizeApiError.fromNetwork(err))
        }
      } finally {
        if (!controller.signal.aborted) setIsLoading(false)
      }
    },
    [abortRef, setIsLoading, setError, setResult, setNerdStats, options]
  )
