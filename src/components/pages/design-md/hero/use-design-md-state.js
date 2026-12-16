import { useCallback, useEffect, useRef, useState } from 'react'
import prependHttp from 'prepend-http'
import { useQueryState } from 'components/hook/use-query-state'
import { hasDomainLikeHostname } from 'helpers/url-input'
import { colorSchemeOf, fetchBrand } from 'helpers/get-brand'
import { normalizeApiError } from 'helpers/api-error'
import { useForcedError } from 'components/hook/use-forced-error'

export const useDesignMdState = () => {
  const [query, setQuery] = useQueryState()
  const [isMounted, setIsMounted] = useState(false)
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
    setIsMounted(true)
  }, [])

  useEffect(() => {
    if (!isMounted) return
    setInputUrl(query.url || '')
  }, [isMounted, query.url])

  const fetchSite = useCallback(
    async (
      rawUrl,
      {
        syncQuery = true,
        fillInput = true,
        colorScheme: scheme = colorScheme
      } = {}
    ) => {
      const trimmedValue = rawUrl.trim()
      if (!trimmedValue) {
        setInputError('Enter a domain to read.')
        return
      }

      const normalizedUrl = prependHttp(trimmedValue)
      if (!hasDomainLikeHostname(normalizedUrl)) {
        setInputError('Enter a valid URL format.')
        return
      }

      const requestId = ++requestIdRef.current
      setInputError('')
      setError(null)
      setResult(null)
      setIsLoading(true)
      if (fillInput) setInputUrl(trimmedValue)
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
      if (url) {
        fetchSite(url, { syncQuery: false, colorScheme: scheme })
        return
      }
      requestIdRef.current += 1
      setInputUrl('')
      setCurrentUrl('')
      setResult(null)
      setError(null)
      setInputError('')
      setIsLoading(false)
      lastSubmittedRef.current = ''
    },
    [fetchSite]
  )

  useEffect(() => {
    if (!isMounted || didInitial.current) return
    didInitial.current = true
    loadFromQuery(query.url, colorScheme)
  }, [isMounted, query.url, colorScheme, loadFromQuery])

  useEffect(() => {
    const onPopState = () => {
      const params = new URLSearchParams(window.location.search)
      loadFromQuery(params.get('url'), colorSchemeOf(params.get('colorScheme')))
    }
    window.addEventListener('popstate', onPopState)
    return () => window.removeEventListener('popstate', onPopState)
  }, [loadFromQuery])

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
      const normalizedUrl = trimmedValue ? prependHttp(trimmedValue) : ''
      const isShowingIt =
        normalizedUrl &&
        lastSubmittedRef.current === normalizedUrl &&
        result &&
        !shownError
      if (!isShowingIt) fetchSite(value)
    },
    [fetchSite, result, shownError]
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
    fetchSite,
    submit,
    handleBlur,
    handleKeyDown
  }
}
