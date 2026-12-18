import { useCallback } from 'react'
import { mqlCode } from 'helpers/mql-code'
import { trackEvent } from 'helpers/gtag'
import { useHeroRequest } from 'components/patterns/BrowserHero/use-hero-request'
import { htmlParams, htmlQuery } from './html-options'
import { toHtmlResult } from './html-source'

export const htmlSnippets = (url, options) => mqlCode(url, htmlParams(options))

export const useFetchHtml = ({ setResult, options, ...state }) => {
  const request = useHeroRequest(state)
  return useCallback(
    (url, { track, options: requestOptions = options } = {}) => {
      if (track) trackEvent('demo submit', { product: 'html' })
      return request(htmlQuery(url, requestOptions), ({ html }) => {
        setResult(toHtmlResult(url, html))
      })
    },
    [request, setResult, options]
  )
}
