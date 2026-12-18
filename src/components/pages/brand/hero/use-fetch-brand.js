import { useCallback } from 'react'
import { mqlCode } from 'helpers/mql-code'
import { trackEvent } from 'helpers/gtag'
import {
  useCancelRequest,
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
  const cancel = useCancelRequest(state)
  return useCallback(
    (url, { track, options: requestOptions = options } = {}) => {
      if (selectedGroups(requestOptions).length === 0) {
        cancel()
        return
      }
      if (track) trackEvent('demo submit', { product: 'brand' })
      return request(brandQuery(url, requestOptions), ({ brand }) => {
        if (!brand) return NO_BRAND_ERROR
        setResult({ url, brand, groups: selectedGroups(requestOptions) })
      })
    },
    [request, cancel, setResult, options]
  )
}
