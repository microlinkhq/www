import { useCallback } from 'react'
import { responseHeaders } from 'helpers/response-headers'
import { normalizeApiError } from 'helpers/api-error'
import { fetchApi } from 'helpers/api-fetch'

const UNREADABLE_MESSAGE = 'The response could not be read. Try again.'

export const cancelRequest = ({
  abortRef,
  setIsLoading,
  setError,
  setNerdStats
}) => {
  abortRef.current?.abort()
  setIsLoading(false)
  setError(null)
  setNerdStats(null)
}

export const useHeroRequest = ({
  abortRef,
  setIsLoading,
  setError,
  setNerdStats
}) =>
  useCallback(
    async (query, showData) => {
      if (abortRef.current) abortRef.current.abort()
      const controller = new window.AbortController()
      abortRef.current = controller

      setIsLoading(true)
      setError(null)
      setNerdStats(null)

      try {
        const { res, json } = await fetchApi(query, {
          signal: controller.signal
        })
        if (controller.signal.aborted) return

        if (!res.ok) {
          setError(normalizeApiError(json, res))
          return
        }

        if (!json?.data) throw new Error(UNREADABLE_MESSAGE)

        const rejection = showData(json.data)
        if (rejection) {
          setError(normalizeApiError(rejection, res))
          return
        }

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
    [abortRef, setIsLoading, setError, setNerdStats]
  )
