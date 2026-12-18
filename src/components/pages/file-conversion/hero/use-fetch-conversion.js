import { useCallback } from 'react'
import { mqlCode } from 'helpers/mql-code'
import { trackEvent } from 'helpers/gtag'
import { useHeroRequest } from 'components/patterns/BrowserHero/use-hero-request'
import { conversionParams, conversionQuery } from './conversion-options'
import { conversionResult } from './conversion-result'

const NOT_CONVERTED_ERROR = {
  code: 'ENOCONTENT',
  message: 'This file could not be converted to the selected format.'
}

export const conversionSnippets = (url, format, options) =>
  mqlCode(url, conversionParams(format, options))

export const useFetchConversion = ({ setResult, ...state }) => {
  const request = useHeroRequest(state)
  return useCallback(
    (url, { track, format, options }) => {
      if (track) trackEvent('demo submit', { product: 'file-conversion' })
      return request(conversionQuery(url, format, options), data => {
        const result = conversionResult(url, format, data)
        if (!result) return NOT_CONVERTED_ERROR
        setResult(result)
      })
    },
    [request, setResult]
  )
}
