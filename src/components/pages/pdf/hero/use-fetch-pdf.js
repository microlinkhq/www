import { useCallback } from 'react'
import { mqlCode } from 'helpers/mql-code'
import { trackEvent } from 'helpers/gtag'
import {
  AWAITING_ASSET,
  nerdStatsOf,
  useApiRequest
} from 'components/patterns/BrowserHero/use-hero-request'
import { pdfParams, pdfQuery } from './pdf-options'

export const pdfSnippets = (url, options) =>
  mqlCode(url, pdfParams(url, options))

export const useFetchPdf = ({
  onRequestTiming,
  imgKeyRef,
  awaitingSrcRef,
  setPdfSrc,
  options,
  ...state
}) => {
  const { setNerdStats } = state
  const request = useApiRequest(state)

  return useCallback(
    (url, { track, options: requestOptions = options } = {}) => {
      if (track) trackEvent('demo submit', { product: 'pdf' })
      awaitingSrcRef.current = null
      return request(
        pdfQuery(url, requestOptions),
        ({ res, json, elapsedMs }) => {
          onRequestTiming?.(elapsedMs, url)

          const data = json?.data
          if (data) setNerdStats(nerdStatsOf(res, data))

          const src = data?.pdf?.url
          if (!src) return
          awaitingSrcRef.current = src
          imgKeyRef.current += 1
          setPdfSrc(src)
          return AWAITING_ASSET
        }
      )
    },
    [
      request,
      onRequestTiming,
      imgKeyRef,
      awaitingSrcRef,
      setPdfSrc,
      setNerdStats,
      options
    ]
  )
}
