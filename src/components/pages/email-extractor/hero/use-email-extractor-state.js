import { useCallback, useState } from 'react'

import {
  WEB_URL,
  useQueryLoad,
  useUrlRequest
} from 'components/hook/use-url-request'
import { countriesOf, fetchContacts } from 'helpers/email-extractor'
import { trackEvent } from 'helpers/gtag'
import { navigateInPlace } from 'helpers/in-place-navigation'
import { PAGE_INPUT, TEXT_INPUT } from '../shared'
import { useTextContacts } from './use-text-contacts'

const FETCH_FAILED = 'We couldn’t open this page.'
const EMPTY_INPUT = 'Paste the link of a page with contacts.'
const INVALID_INPUT = 'Enter a valid URL, like example.com/contact.'
const FETCH_EVENT = 'email extractor fetch'
const TEXT_EVENT = 'email extractor read text'

const toQuery = (url, countries) => ({
  ...(url && { url }),
  ...(countries.length > 0 && { country: countries.join(',') })
})

const toInputQuery = (input, url, countries) =>
  input === TEXT_INPUT
    ? { input: TEXT_INPUT, ...toQuery('', countries) }
    : toQuery(url, countries)

const CONTACTS_REQUEST = {
  ...WEB_URL,
  keyOf: (value, countries) => `${WEB_URL.keyOf(value)} ${countries}`,
  emptyMessage: EMPTY_INPUT,
  invalidMessage: INVALID_INPUT,
  errorMessage: FETCH_FAILED,
  toQuery,
  request: fetchContacts
}

const inputOf = value => (value === TEXT_INPUT ? TEXT_INPUT : PAGE_INPUT)

export const useEmailExtractorState = () => {
  const [input, setInput] = useState(PAGE_INPUT)
  const [countries, setCountries] = useState([])
  const page = useUrlRequest(CONTACTS_REQUEST)
  const pasted = useTextContacts()
  const { readAgain } = pasted
  const { query, setQuery, setInputUrl, setInputError, load, isCurrent } = page

  const open = useCallback(
    (nextInput, url, nextCountries) => {
      setInput(nextInput)
      setCountries(nextCountries)
      readAgain(nextCountries)
      if (nextInput === TEXT_INPUT || isCurrent(url, nextCountries)) return
      setInputUrl(url)
      load(url, nextCountries)
    },
    [isCurrent, load, readAgain, setInputUrl]
  )

  useQueryLoad({
    onOpen: useCallback(
      () =>
        open(inputOf(query.input), query.url || '', countriesOf(query.country)),
      [open, query.input, query.url, query.country]
    ),
    onPopState: useCallback(
      params => {
        const url = params.get('url') || ''
        const nextInput = inputOf(params.get('input'))
        const nextCountries = countriesOf(params.get('country'))
        setQuery(toInputQuery(nextInput, url, nextCountries), {
          replace: true,
          navigate: false
        })
        open(nextInput, url, nextCountries)
      },
      [open, setQuery]
    )
  })

  const syncQuery = (nextInput, nextCountries) =>
    setQuery(toInputQuery(nextInput, page.currentUrl, nextCountries), {
      replace: true
    })

  const syncCountries = nextCountries => {
    const nextQuery = toInputQuery(input, page.currentUrl, nextCountries)
    setQuery(nextQuery, { replace: true, navigate: false })
    navigateInPlace(nextQuery)
  }

  const submitUrl = value => {
    trackEvent(FETCH_EVENT)
    if (isCurrent(value, countries) && !page.error) {
      setInputUrl(value)
      setInputError('')
      return
    }
    page.run(value, { option: countries })
  }

  const submitText = () => {
    trackEvent(TEXT_EVENT)
    pasted.read(pasted.text, countries)
  }

  return {
    input,
    countries,
    page: {
      inputUrl: page.inputUrl,
      inputError: page.inputError,
      result: page.result,
      error: page.error,
      isLoading: page.isLoading,
      handleChange: page.handleChange,
      handleKeyDown: page.handleKeyDown,
      handleBlur: event => page.handleBlur(event, countries),
      handleSubmit: event => {
        event.preventDefault()
        page.skipBlurRef.current = true
        if (!WEB_URL.resolve(page.inputUrl)) {
          event.currentTarget.elements.url.focus()
        }
        submitUrl(page.inputUrl)
      },
      handleExample: submitUrl,
      retry: () => submitUrl(page.currentUrl)
    },
    pasted: {
      text: pasted.text,
      inputError: pasted.inputError,
      result: pasted.result,
      error: pasted.error,
      isLoading: pasted.isLoading,
      handleChange: pasted.handleChange,
      handleSubmit: event => {
        event.preventDefault()
        if (!pasted.text.trim()) event.currentTarget.elements.text.focus()
        submitText()
      },
      retry: submitText
    },
    handleInput: nextInput => {
      setInput(nextInput)
      syncQuery(nextInput, countries)
    },
    handleCountries: nextCountries => {
      setCountries(nextCountries)
      syncCountries(nextCountries)
      readAgain(nextCountries)
    }
  }
}
