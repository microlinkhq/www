import { useCallback } from 'react'
import { mqlCode } from 'helpers/mql-code'
import { trackEvent } from 'helpers/gtag'
import {
  nerdStatsOf,
  useApiRequest
} from 'components/patterns/BrowserHero/use-hero-request'
import { metadataParams, metadataQuery } from './metadata-options'

export const metadataSnippets = (url, options) =>
  mqlCode(url, { ...metadataParams(options), sdkMethod: 'metadata' })

export const useFetchMetadata = ({
  onRequestTiming,
  onUrlChange,
  onDataChange,
  setResult,
  options,
  ...state
}) => {
  const { setNerdStats } = state
  const request = useApiRequest(state)

  return useCallback(
    (url, { track, options: requestOptions = options } = {}) => {
      if (track) trackEvent('demo submit', { product: 'metadata' })
      return request(
        metadataQuery(url, requestOptions),
        ({ res, json, elapsedMs }) => {
          onRequestTiming?.(elapsedMs, url)

          const data = json?.data
          if (!data) return
          setResult(data)
          setNerdStats(nerdStatsOf(res, data))
          onUrlChange?.(url)
          onDataChange?.(data)
        }
      )
    },
    [
      request,
      onRequestTiming,
      onUrlChange,
      onDataChange,
      setResult,
      setNerdStats,
      options
    ]
  )
}
