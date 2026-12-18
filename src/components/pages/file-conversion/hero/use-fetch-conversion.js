import { useCallback } from 'react'
import { responseHeaders } from 'helpers/response-headers'
import { mqlCode } from 'helpers/mql-code'
import { normalizeApiError } from 'helpers/api-error'
import { fetchApi } from 'helpers/api-fetch'
import { trackEvent } from 'helpers/gtag'
import { conversionParams, conversionQuery } from './conversion-options'
import { conversionResult } from './conversion-result'

const UNREADABLE_MESSAGE = 'The response could not be read. Try again.'

const NOT_CONVERTED_ERROR = {
  code: 'ENOCONTENT',
  message: 'This file could not be converted to the selected format.'
}

export const conversionSnippets = (url, format, options) =>
  mqlCode(url, conversionParams(format, options))

export const useFetchConversion = ({
  abortRef,
  setIsLoading,
  setError,
  setResult,
  setNerdStats
}) =>
  useCallback(
    async (url, { track, format, options }) => {
      if (track) trackEvent('demo submit', { product: 'file-conversion' })
      if (abortRef.current) abortRef.current.abort()
      const controller = new window.AbortController()
      abortRef.current = controller

      setIsLoading(true)
      setError(null)
      setNerdStats(null)

      try {
        const { res, json } = await fetchApi(
          conversionQuery(url, format, options),
          { signal: controller.signal }
        )
        if (controller.signal.aborted) return

        if (!res.ok) {
          setError(normalizeApiError(json, res))
          return
        }

        if (!json?.data) throw new Error(UNREADABLE_MESSAGE)

        const result = conversionResult(url, format, json.data)
        if (!result) {
          setError(normalizeApiError(NOT_CONVERTED_ERROR, res))
          return
        }

        setResult(result)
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
    [abortRef, setIsLoading, setError, setResult, setNerdStats]
  )
