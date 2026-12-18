import { useCallback } from 'react'
import { responseHeaders } from 'helpers/response-headers'
import { mqlCode } from 'helpers/mql-code'
import { normalizeApiError } from 'helpers/api-error'
import { fetchApi } from 'helpers/api-fetch'
import { trackEvent } from 'helpers/gtag'
import SAVED_VIDEO from './saved-video.json'
import SAVED_AUDIO from './saved-audio.json'
import { isDefaultValues, mediaParams, mediaQuery } from './media-options'

const UNREADABLE_MESSAGE = 'The response could not be read. Try again.'

export const SAVED_RESULTS = [SAVED_VIDEO, SAVED_AUDIO]

export const savedResultFor = (url, values, { needsResponseDetails } = {}) =>
  needsResponseDetails || !isDefaultValues(values)
    ? undefined
    : SAVED_RESULTS.find(saved => saved.url === url)

export const mediaSnippets = (url, options) =>
  mqlCode(url, mediaParams(options))

export const useFetchMedia = ({
  abortRef,
  setIsLoading,
  setError,
  setResult,
  setNerdStats,
  options
}) =>
  useCallback(
    async (
      url,
      { track, needsResponseDetails, options: requestOptions = options } = {}
    ) => {
      if (abortRef.current) abortRef.current.abort()
      setError(null)

      const saved = savedResultFor(url, requestOptions, {
        needsResponseDetails
      })
      if (saved) {
        setIsLoading(false)
        setNerdStats(null)
        setResult(saved)
        return
      }

      if (track) trackEvent('demo submit', { product: 'media' })
      const controller = new window.AbortController()
      abortRef.current = controller

      setIsLoading(true)
      setNerdStats(null)

      try {
        const { res, json } = await fetchApi(mediaQuery(url, requestOptions), {
          signal: controller.signal
        })
        if (controller.signal.aborted) return

        if (!res.ok) {
          setError(normalizeApiError(json, res))
          return
        }

        if (!json?.data) throw new Error(UNREADABLE_MESSAGE)

        setResult({ ...json.data, url })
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
