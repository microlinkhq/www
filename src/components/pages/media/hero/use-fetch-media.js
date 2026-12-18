import { useCallback } from 'react'
import { mqlCode } from 'helpers/mql-code'
import { trackEvent } from 'helpers/gtag'
import {
  cancelRequest,
  useHeroRequest
} from 'components/patterns/BrowserHero/use-hero-request'
import SAVED_VIDEO from './saved-video.json'
import SAVED_AUDIO from './saved-audio.json'
import {
  isDefaultValues,
  mediaParams,
  mediaQuery,
  selectedKinds
} from './media-options'

export const SAVED_RESULTS = [SAVED_VIDEO, SAVED_AUDIO]

export const savedResultFor = (url, values, { needsResponseDetails } = {}) =>
  needsResponseDetails || !isDefaultValues(values)
    ? undefined
    : SAVED_RESULTS.find(saved => saved.url === url)

export const mediaSnippets = (url, options) =>
  mqlCode(url, mediaParams(options))

export const useFetchMedia = ({ setResult, options, ...state }) => {
  const request = useHeroRequest(state)
  const { abortRef, setIsLoading, setError, setNerdStats } = state
  return useCallback(
    (
      url,
      { track, needsResponseDetails, options: requestOptions = options } = {}
    ) => {
      const cancel = () =>
        cancelRequest({ abortRef, setIsLoading, setError, setNerdStats })
      if (selectedKinds(requestOptions).length === 0) return cancel()

      const saved = savedResultFor(url, requestOptions, {
        needsResponseDetails
      })
      if (saved) {
        cancel()
        setResult(saved)
        return
      }

      if (track) trackEvent('demo submit', { product: 'media' })
      return request(mediaQuery(url, requestOptions), data => {
        setResult({ ...data, url })
      })
    },
    [
      request,
      abortRef,
      setIsLoading,
      setError,
      setNerdStats,
      setResult,
      options
    ]
  )
}
