import { useCallback, useEffect, useRef, useState } from 'react'
import prependHttp from 'prepend-http'
import { useQueryState } from 'components/hook/use-query-state'
import { hasDomainLikeHostname } from 'helpers/url-input'
import { colorSchemeOf, fetchBrand } from 'helpers/get-brand'
import { normalizeApiError } from 'helpers/api-error'
import { useForcedError } from 'components/hook/use-forced-error'

const EMPTY_DOMAIN_ERROR = 'Enter a domain to read.'
const INVALID_DOMAIN_ERROR = 'Enter a valid URL format.'

const domainErrorOf = trimmedValue => {
  if (!trimmedValue) return EMPTY_DOMAIN_ERROR
  if (!hasDomainLikeHostname(prependHttp(trimmedValue))) {
    return INVALID_DOMAIN_ERROR
  }
  return ''
}

export const useDesignMdState = () => {
  const [query, setQuery] = useQueryState()
  const [inputUrl, setInputUrl] = useState('')
  const [inputError, setInputError] = useState('')
  const [currentUrl, setCurrentUrl] = useState('')
  const [result, setResult] = useState(null)
  const [error, setError] = useState(null)
  const shownError = useForcedError(error)
  const [isLoading, setIsLoading] = useState(false)
  const skipBlurRef = useRef(false)
  const lastSubmittedRef = useRef('')
  const requestIdRef = useRef(0)
  const didInitial = useRef(false)
  const colorScheme = colorSchemeOf(query.colorScheme)

  useEffect(() => {
    setInputUrl(query.url || '')
  }, [query.url])

  const fetchSite = useCallback(
    async (
      rawUrl,
      { syncQuery = true, colorScheme: scheme = colorScheme } = {}
    ) => {
      const trimmedValue = rawUrl.trim()
      const domainError = domainErrorOf(trimmedValue)
      if (domainError) {
        setInputError(domainError)
        return
      }

      const normalizedUrl = prependHttp(trimmedValue)

      const requestId = ++requestIdRef.current
      setInputError('')
      setError(null)
      setResult(null)
      setIsLoading(true)
      setInputUrl(trimmedValue)
      setCurrentUrl(trimmedValue)
      lastSubmittedRef.current = normalizedUrl

      if (syncQuery) {
        setQuery({ url: trimmedValue })
      }

      try {
        const brand = await fetchBrand(normalizedUrl, { colorScheme: scheme })
        if (requestId !== requestIdRef.current) return
        setResult({ brand, url: normalizedUrl })
      } catch (err) {
        if (requestId !== requestIdRef.current) return
        setResult(null)
        setError(
          normalizeApiError.fromMql(err, "We couldn't read this site's design.")
        )
      } finally {
        if (requestId === requestIdRef.current) setIsLoading(false)
      }
    },
    [colorScheme, setQuery]
  )

  const loadFromQuery = useCallback(
    (url, scheme) => {
      requestIdRef.current += 1
      setIsLoading(false)
      const trimmedValue = url?.trim() ?? ''
      const domainError = domainErrorOf(trimmedValue)
      if (!domainError) {
        fetchSite(trimmedValue, { syncQuery: false, colorScheme: scheme })
        return
      }
      setInputUrl(trimmedValue)
      setCurrentUrl('')
      setResult(null)
      setError(null)
      setInputError(trimmedValue ? domainError : '')
      lastSubmittedRef.current = ''
    },
    [fetchSite]
  )

  useEffect(() => {
    if (didInitial.current) return
    didInitial.current = true
    loadFromQuery(query.url, colorScheme)
  }, [query.url, colorScheme, loadFromQuery])

  useEffect(() => {
    const onPopState = () => {
      const params = new URLSearchParams(window.location.search)
      setQuery(Object.fromEntries(params), { replace: true, navigate: false })
      loadFromQuery(params.get('url'), colorSchemeOf(params.get('colorScheme')))
    }
    window.addEventListener('popstate', onPopState)
    return () => window.removeEventListener('popstate', onPopState)
  }, [loadFromQuery, setQuery])

  const handleBlur = useCallback(event => {
    if (skipBlurRef.current) {
      skipBlurRef.current = false
      return
    }
    const value = event.target.value
    if (prependHttp(value.trim()) === lastSubmittedRef.current) {
      setInputError('')
    }
  }, [])

  const submit = useCallback(
    value => {
      const trimmedValue = value.trim()
      const isShowingIt =
        result && lastSubmittedRef.current === prependHttp(trimmedValue)
      if (!isShowingIt) {
        fetchSite(value)
        return
      }
      setInputUrl(trimmedValue)
      setInputError('')
    },
    [fetchSite, result]
  )

  const pickExample = useCallback(
    url => {
      skipBlurRef.current = true
      submit(url)
    },
    [submit]
  )

  const handleKeyDown = useCallback(
    event => {
      if (event.key !== 'Escape') return
      skipBlurRef.current = true
      setInputUrl(currentUrl)
      event.target.blur()
    },
    [currentUrl]
  )

  const changeColorScheme = useCallback(
    next => {
      setQuery({ colorScheme: next })
      if (currentUrl) {
        fetchSite(currentUrl, { syncQuery: false, colorScheme: next })
      }
    },
    [currentUrl, fetchSite, setQuery]
  )

  return {
    colorScheme,
    changeColorScheme,
    inputUrl,
    setInputUrl,
    inputError,
    setInputError,
    currentUrl,
    result,
    error: shownError,
    isLoading,
    skipBlurRef,
    submit,
    pickExample,
    handleBlur,
    handleKeyDown
  }
}
