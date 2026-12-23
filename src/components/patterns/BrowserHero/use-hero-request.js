import { useCallback } from 'react'
import { responseHeaders } from 'helpers/response-headers'
import { normalizeApiError } from 'helpers/api-error'
import { fetchApi } from 'helpers/api-fetch'

export const AWAITING_ASSET = Symbol('awaiting asset')

const UNREADABLE_MESSAGE = 'The response could not be read. Try again.'

export const useCancelRequest = ({
  abortRef,
  setIsLoading,
  setError,
  setNerdStats
}) =>
  useCallback(() => {
    abortRef.current?.abort()
    setIsLoading(false)
    setError(null)
    setNerdStats(null)
  }, [abortRef, setIsLoading, setError, setNerdStats])

export const nerdStatsOf = (res, data) => ({
  stats: responseHeaders(res.headers),
  response: JSON.stringify(data, null, 2)
})

export const useApiRequest = ({
  abortRef,
  setIsLoading,
  setError,
  setNerdStats
}) =>
  useCallback(
    async (query, onSuccess) => {
      abortRef.current?.abort()
      const controller = new window.AbortController()
      abortRef.current = controller

      setIsLoading(true)
      setError(null)
      setNerdStats(null)

      const startedAt = Date.now()
      let outcome

      try {
        const { res, json } = await fetchApi(query, {
          signal: controller.signal
        })
        if (controller.signal.aborted) return
        const elapsedMs = Date.now() - startedAt

        if (!res.ok) {
          setError(normalizeApiError(json, res))
          return
        }

        outcome = onSuccess({ res, json, elapsedMs })
      } catch (err) {
        if (err.name !== 'AbortError' && !controller.signal.aborted) {
          setError(normalizeApiError.fromNetwork(err))
        }
      } finally {
        if (outcome !== AWAITING_ASSET && !controller.signal.aborted) {
          setIsLoading(false)
        }
      }
    },
    [abortRef, setIsLoading, setError, setNerdStats]
  )

export const useHeroRequest = state => {
  const { setError, setNerdStats } = state
  const request = useApiRequest(state)

  return useCallback(
    (query, showData) =>
      request(query, ({ res, json }) => {
        if (!json?.data) throw new Error(UNREADABLE_MESSAGE)

        const rejection = showData(json.data)
        if (rejection) setError(normalizeApiError(rejection, res))
        else setNerdStats(nerdStatsOf(res, json.data))
      }),
    [request, setError, setNerdStats]
  )
}
