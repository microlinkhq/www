import { useCallback } from 'react'
import { mqlCode } from 'helpers/mql-code'
import { trackEvent } from 'helpers/gtag'
import {
  cancelRequest,
  useHeroRequest
} from 'components/patterns/BrowserHero/use-hero-request'
import { brandParams, brandQuery, selectedGroups } from './brand-options'

const NO_BRAND_ERROR = {
  code: 'ENOBRAND',
  message: 'This URL has no HTML page to read a design from.'
}

export const brandSnippets = (url, options) =>
  mqlCode(url, brandParams(options))

export const useFetchBrand = ({ setResult, options, ...state }) => {
  const request = useHeroRequest(state)
  const { abortRef, setIsLoading, setError, setNerdStats } = state
  return useCallback(
    (url, { track, options: requestOptions = options } = {}) => {
      if (selectedGroups(requestOptions).length === 0) {
        cancelRequest({ abortRef, setIsLoading, setError, setNerdStats })
        return
      }
      if (track) trackEvent('demo submit', { product: 'brand' })
      return request(brandQuery(url, requestOptions), ({ brand }) => {
        if (!brand) return NO_BRAND_ERROR
        setResult({ url, brand, groups: selectedGroups(requestOptions) })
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
