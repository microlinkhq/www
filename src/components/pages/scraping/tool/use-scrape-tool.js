import { useCallback, useEffect, useState } from 'react'
import prependHttp from 'prepend-http'

import {
  WEB_URL,
  useQueryLoad,
  useUrlRequest
} from 'components/hook/use-url-request'
import { countriesOf } from 'helpers/contacts'
import { trackEvent } from 'helpers/gtag'
import { navigateInPlace } from 'helpers/in-place-navigation'
import { KINDS, kindsOf, scrapePage } from 'helpers/scrape-page'
import { EXAMPLE_KINDS, EXAMPLE_RESULT } from './example'

const toQuery = (url, { kinds, countries }) => ({
  ...(url && { url }),
  get: kinds.join(','),
  ...(countries.length > 0 && { country: countries.join(',') })
})

const SCRAPE_REQUEST = {
  ...WEB_URL,
  keyOf: (value, { countries }) => `${WEB_URL.keyOf(value)} ${countries}`,
  emptyMessage: 'Paste the link of a page.',
  invalidMessage: 'Enter a valid URL, like example.com/contact.',
  errorMessage: 'We couldn’t open this page.',
  toQuery,
  request: (url, { countries }) => scrapePage(url, countries)
}

const choicesFrom = ({ get, country }) => ({
  kinds: get === undefined || get === null ? EXAMPLE_KINDS : kindsOf(get),
  countries: countriesOf(country)
})

const EXAMPLE_URL = EXAMPLE_RESULT.pageUrl

const isExample = url => !url || url === EXAMPLE_URL

export const useScrapeTool = () => {
  const [choices, setChoices] = useState({
    kinds: EXAMPLE_KINDS,
    countries: []
  })
  const [waitingUrl, setWaitingUrl] = useState('')
  const page = useUrlRequest(SCRAPE_REQUEST)
  const { query, setQuery, setInputUrl, setInputError, load, isCurrent } = page

  useEffect(() => {
    if (!query.url) setInputUrl(EXAMPLE_URL)
  }, [query.url, setInputUrl])

  const open = useCallback(
    params => {
      const url = params.url || ''
      const nextChoices = choicesFrom(params)
      setChoices(nextChoices)
      if (isCurrent(url, nextChoices)) return
      load('')
      const target = isExample(url) ? '' : WEB_URL.resolve(url)
      setWaitingUrl(target ?? '')
      if (target === null) setInputError(SCRAPE_REQUEST.invalidMessage)
    },
    [isCurrent, load, setInputError]
  )

  useQueryLoad({
    query,
    setQuery,
    onOpen: useCallback(() => open(query), [open, query]),
    onPopState: useCallback(params => open(Object.fromEntries(params)), [open])
  })

  const choose = nextChoices => {
    setChoices(nextChoices)
    const nextQuery = toQuery(query.url, nextChoices)
    setQuery(nextQuery, { replace: true, navigate: false })
    navigateInPlace(nextQuery)
  }

  const submit = value => {
    trackEvent('scraping tool fetch')
    if (isCurrent(value, choices) && !page.error) {
      setInputUrl(value)
      setInputError('')
      return
    }
    page.run(value, { option: choices })
  }

  const showsExample =
    !page.result && !page.isLoading && !page.error && !waitingUrl
  const result = showsExample ? EXAMPLE_RESULT : page.result

  return {
    ...choices,
    inputUrl: page.inputUrl,
    inputError: page.inputError,
    error: page.error,
    isLoading: page.isLoading,
    result,
    showsExample,
    waitingUrl: page.currentUrl ? '' : waitingUrl,
    request: {
      url:
        result?.pageUrl ??
        prependHttp(page.currentUrl || waitingUrl || EXAMPLE_URL),
      countries: result?.countries ?? choices.countries
    },
    handleChange: page.handleChange,
    handleKeyDown: event => {
      page.handleKeyDown(event)
      if (event.key === 'Escape') setInputUrl(query.url || EXAMPLE_URL)
    },
    handleBlur: event => page.handleBlur(event, choices),
    handleSubmit: event => {
      event.preventDefault()
      page.skipBlurRef.current = true
      if (!WEB_URL.resolve(page.inputUrl)) {
        event.currentTarget.elements.url.focus()
      }
      submit(page.inputUrl)
    },
    retry: () => submit(page.currentUrl),
    handleKind: kind =>
      choose({
        ...choices,
        kinds: KINDS.filter(
          name => choices.kinds.includes(name) !== (name === kind)
        )
      }),
    handleCountries: countries => choose({ ...choices, countries })
  }
}
