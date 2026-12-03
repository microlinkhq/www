import { useCallback, useEffect, useRef, useState } from 'react'
import prependHttp from 'prepend-http'
import { useQueryState } from 'components/hook/use-query-state'
import { useForcedError } from 'components/hook/use-forced-error'
import { trackEvent } from 'helpers/gtag'
import { hasDomainLikeHostname } from 'helpers/url-input'
import { fetchVideo } from 'helpers/video-downloader'
import { normalizeApiError } from 'helpers/api-error'

export const FETCH_FAILED = "We couldn't read this page."
export const EMPTY_INPUT = 'Paste a link to a page with a video.'
export const INVALID_INPUT = 'Enter a valid URL, like x.com/user/status/123.'
export const FETCH_EVENT = 'video downloader fetch'

const queryOf = url => (url ? { url } : {})

export const useVideoDownloaderState = () => {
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

  useEffect(() => {
    setInputUrl(query.url || '')
  }, [query.url])

  const findVideo = useCallback(
    async (rawUrl, { syncQuery = true } = {}) => {
      const trimmedValue = rawUrl.trim()
      if (!trimmedValue) {
        setInputError(EMPTY_INPUT)
        return
      }

      const normalizedUrl = prependHttp(trimmedValue)
      if (!hasDomainLikeHostname(normalizedUrl)) {
        setInputError(INVALID_INPUT)
        return
      }

      const requestId = ++requestIdRef.current
      setInputError('')
      setError(null)
      setResult(null)
      setIsLoading(true)
      setInputUrl(trimmedValue)
      setCurrentUrl(trimmedValue)
      lastSubmittedRef.current = normalizedUrl

      if (syncQuery) setQuery({ url: trimmedValue })

      try {
        const found = await fetchVideo(normalizedUrl)
        if (requestId !== requestIdRef.current) return
        setResult(found)
      } catch (err) {
        if (requestId !== requestIdRef.current) return
        setError(normalizeApiError.fromMql(err, FETCH_FAILED))
      } finally {
        if (requestId === requestIdRef.current) setIsLoading(false)
      }
    },
    [setQuery]
  )

  const loadFromQuery = useCallback(
    url => {
      if (url) {
        findVideo(url, { syncQuery: false })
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
    [findVideo]
  )

  useEffect(() => {
    if (didInitial.current) return
    didInitial.current = true
    loadFromQuery(query.url)
  }, [query.url, loadFromQuery])

  useEffect(() => {
    const onPopState = () => {
      const url = new URLSearchParams(window.location.search).get('url')
      setQuery(queryOf(url), { replace: true, navigate: false })
      loadFromQuery(url)
    }
    window.addEventListener('popstate', onPopState)
    return () => window.removeEventListener('popstate', onPopState)
  }, [setQuery, loadFromQuery])

  const submitUrl = value => {
    trackEvent(FETCH_EVENT)
    const isShown =
      prependHttp(value.trim()) === lastSubmittedRef.current &&
      result &&
      !shownError
    if (isShown) return
    findVideo(value)
  }

  const handleSubmit = event => {
    event.preventDefault()
    skipBlurRef.current = true
    submitUrl(inputUrl)
  }

  const handleChange = event => {
    setInputError('')
    setInputUrl(event.target.value)
  }

  const handleKeyDown = event => {
    if (event.key !== 'Escape') return
    skipBlurRef.current = true
    setInputUrl(currentUrl)
    event.target.blur()
  }

  const handleExample = url => {
    trackEvent(FETCH_EVENT)
    skipBlurRef.current = true
    findVideo(url)
  }

  const retry = () => submitUrl(currentUrl)

  const handleBlur = useCallback(event => {
    if (skipBlurRef.current) {
      skipBlurRef.current = false
      return
    }
    if (prependHttp(event.target.value.trim()) === lastSubmittedRef.current) {
      setInputError('')
    }
  }, [])

  return {
    inputUrl,
    inputError,
    currentUrl,
    result,
    error: shownError,
    isLoading,
    handleSubmit,
    handleChange,
    handleKeyDown,
    handleBlur,
    handleExample,
    retry
  }
}
