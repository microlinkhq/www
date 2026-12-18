import { useCallback } from 'react'
import { mqlCode } from 'helpers/mql-code'
import { trackEvent } from 'helpers/gtag'
import { useHeroRequest } from 'components/patterns/BrowserHero/use-hero-request'
import { itemNoun, textParams, textQuery } from './text-options'
import { textParagraphs } from './text-body'

export const textSnippets = (url, options) => mqlCode(url, textParams(options))

export const useFetchText = ({ setResult, options, ...state }) => {
  const request = useHeroRequest(state)
  return useCallback(
    (url, { track, options: requestOptions = options } = {}) => {
      if (track) trackEvent('demo submit', { product: 'text' })
      return request(textQuery(url, requestOptions), ({ text }) => {
        setResult({
          url,
          paragraphs: textParagraphs(text),
          noun: itemNoun(requestOptions)
        })
      })
    },
    [request, setResult, options]
  )
}
