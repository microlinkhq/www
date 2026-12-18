import { useCallback } from 'react'
import { responseHeaders } from 'helpers/response-headers'
import { mqlCode } from 'helpers/mql-code'
import { normalizeApiError } from 'helpers/api-error'
import { fetchApi } from 'helpers/api-fetch'
import { trackEvent } from 'helpers/gtag'
import { brandParams, brandQuery, selectedGroups } from './brand-options'

const NO_BRAND_ERROR = {
  code: 'ENOBRAND',
  message: 'This URL has no HTML page to read a design from.'
}

const UNREADABLE_MESSAGE = 'The response could not be read. Try again.'

export const brandSnippets = (url, options) =>
  mqlCode(url, brandParams(options))

export const useFetchBrand = ({
  abortRef,
  setIsLoading,
  setError,
  setResult,
  setNerdStats,
  options
}) =>
  useCallback(
    async (url, { track, options: requestOptions = options } = {}) => {
      if (track) trackEvent('demo submit', { product: 'brand' })
      if (abortRef.current) abortRef.current.abort()
      const controller = new window.AbortController()
      abortRef.current = controller

      setIsLoading(true)
      setError(null)
      setNerdStats(null)

      try {
        const { res, json } = await fetchApi(brandQuery(url, requestOptions), {
          signal: controller.signal
        })
        if (controller.signal.aborted) return

        if (!res.ok) {
          setError(normalizeApiError(json, res))
          return
        }

        if (!json?.data) throw new Error(UNREADABLE_MESSAGE)

        const { brand } = json.data
        if (!brand) {
          setError(normalizeApiError(NO_BRAND_ERROR, res))
          return
        }

        setResult({ url, brand, groups: selectedGroups(requestOptions) })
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
