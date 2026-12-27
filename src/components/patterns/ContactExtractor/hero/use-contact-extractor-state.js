import { useCallback, useMemo, useState } from 'react'

import {
  WEB_URL,
  useQueryLoad,
  useUrlRequest
} from 'components/hook/use-url-request'
import { countriesOf, fetchContacts } from 'helpers/contacts'
import { trackEvent } from 'helpers/gtag'
import { navigateInPlace } from 'helpers/in-place-navigation'
import { PAGE_INPUT, TEXT_INPUT } from '../kinds'
import { recallPage, rememberPage } from '../last-read'
import { useTextContacts } from './use-text-contacts'

const FETCH_FAILED = 'We couldn’t open this page.'

const toQuery = (url, countries) => ({
  ...(url && { url }),
  ...(countries.length > 0 && { country: countries.join(',') })
})

const toInputQuery = (input, url, countries) =>
  input === TEXT_INPUT
    ? { input: TEXT_INPUT, ...toQuery('', countries) }
    : toQuery(url, countries)

const readPage = async (kind, url, countries) => {
  const recalled = recallPage(kind, url, countries)
  if (recalled) return recalled
  const result = await fetchContacts(url, countries)
  rememberPage(result)
  return result
}

const toContactsRequest = ({ kind, emptyLink, invalidLink }) => ({
  ...WEB_URL,
  keyOf: (value, countries) => `${WEB_URL.keyOf(value)} ${countries}`,
  emptyMessage: emptyLink,
  invalidMessage: invalidLink,
  errorMessage: FETCH_FAILED,
  toQuery,
  request: (url, countries) => readPage(kind, url, countries)
})

const inputOf = value => (value === TEXT_INPUT ? TEXT_INPUT : PAGE_INPUT)

export const useContactExtractorState = tool => {
  const { kind, eventName, emptyText } = tool
  const [input, setInput] = useState(PAGE_INPUT)
  const [countries, setCountries] = useState([])
  const page = useUrlRequest(useMemo(() => toContactsRequest(tool), [tool]))
  const pasted = useTextContacts(emptyText)
  const { readAgain } = pasted
  const { query, setQuery, setInputUrl, setInputError, load, isCurrent } = page

  const open = useCallback(
    (nextInput, url, nextCountries) => {
      setInput(nextInput)
      setCountries(nextCountries)
      if (kind.hasCountries) readAgain(nextCountries)
      if (nextInput === TEXT_INPUT || isCurrent(url, nextCountries)) return
      setInputUrl(url)
      load(url, nextCountries)
    },
    [isCurrent, kind, load, readAgain, setInputUrl]
  )

  const countriesFrom = useCallback(
    value => (kind.hasCountries ? countriesOf(value) : []),
    [kind]
  )

  useQueryLoad({
    onOpen: useCallback(
      () =>
        open(
          inputOf(query.input),
          query.url || '',
          countriesFrom(query.country)
        ),
      [open, countriesFrom, query.input, query.url, query.country]
    ),
    onPopState: useCallback(
      params => {
        const url = params.get('url') || ''
        const nextInput = inputOf(params.get('input'))
        const nextCountries = countriesFrom(params.get('country'))
        setQuery(toInputQuery(nextInput, url, nextCountries), {
          replace: true,
          navigate: false
        })
        open(nextInput, url, nextCountries)
      },
      [open, countriesFrom, setQuery]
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
    trackEvent(`${eventName} fetch`)
    if (isCurrent(value, countries) && !page.error) {
      setInputUrl(value)
      setInputError('')
      return
    }
    page.run(value, { option: countries })
  }

  const submitText = () => {
    trackEvent(`${eventName} read text`)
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
