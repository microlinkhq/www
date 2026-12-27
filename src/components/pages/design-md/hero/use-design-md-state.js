import { useCallback } from 'react'

import {
  WEB_URL,
  useQueryLoad,
  useUrlRequest
} from 'components/hook/use-url-request'
import { colorSchemeOf, fetchBrand } from 'helpers/get-brand'

const BRAND_REQUEST = {
  ...WEB_URL,
  keyOf: (value, colorScheme) => `${WEB_URL.keyOf(value)} ${colorScheme}`,
  emptyMessage: 'Enter a domain to read.',
  invalidMessage: 'Enter a valid URL format.',
  errorMessage: "We couldn't read this site's design.",
  toQuery: url => ({ url }),
  request: async (url, colorScheme) => ({
    brand: await fetchBrand(url, { colorScheme }),
    url
  })
}

export const useDesignMdState = () => {
  const {
    query,
    setQuery,
    inputUrl,
    setInputUrl,
    inputError,
    setInputError,
    currentUrl,
    result,
    error,
    isLoading,
    skipBlurRef,
    run,
    load,
    isCurrent,
    handleKeyDown,
    handleBlur
  } = useUrlRequest(BRAND_REQUEST)
  const colorScheme = colorSchemeOf(query.colorScheme)

  useQueryLoad({
    query,
    onOpen: useCallback(
      () => load(query.url?.trim(), colorScheme),
      [load, query.url, colorScheme]
    ),
    onPopState: useCallback(
      params => {
        const url = (params.get('url') || '').trim()
        const nextColorScheme = colorSchemeOf(params.get('colorScheme'))
        setQuery(Object.fromEntries(params), { replace: true, navigate: false })
        if (isCurrent(url, nextColorScheme)) return
        load(url, nextColorScheme)
      },
      [isCurrent, load, setQuery]
    )
  })

  const submit = value => {
    if (!result || !isCurrent(value, colorScheme)) {
      run(value, { option: colorScheme })
      return
    }
    setInputUrl(value.trim())
    setInputError('')
  }

  return {
    colorScheme,
    changeColorScheme: next => {
      setQuery({ colorScheme: next })
      if (currentUrl) run(currentUrl, { option: next, syncQuery: false })
    },
    inputUrl,
    setInputUrl,
    inputError,
    setInputError,
    currentUrl,
    result,
    error,
    isLoading,
    skipBlurRef,
    submit,
    pickExample: url => {
      skipBlurRef.current = true
      submit(url)
    },
    handleBlur: event => handleBlur(event, colorScheme),
    handleKeyDown
  }
}
