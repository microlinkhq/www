import { useCallback, useEffect, useRef, useState } from 'react'
import prependHttp from 'prepend-http'
import { useQueryState } from 'components/hook/use-query-state'
import { useForcedError } from 'components/hook/use-forced-error'
import { hasDomainLikeHostname } from 'helpers/url-input'
import { fetchVideo } from 'helpers/video-downloader'
import { normalizeApiError } from 'helpers/api-error'

const FETCH_FAILED = "We couldn't read this page."

export const useVideoDownloaderState = () => {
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

  useEffect(() => {
    setIsMounted(true)
  }, [])

  useEffect(() => {
    if (!isMounted) return
    setInputUrl(query.url || '')
  }, [isMounted, query.url])

  const findVideo = useCallback(
    async (rawUrl, { syncQuery = true } = {}) => {
      const trimmedValue = rawUrl.trim()
      if (!trimmedValue) {
        setInputError('Paste a link to a page with a video.')
        return
      }

      const normalizedUrl = prependHttp(trimmedValue)
      if (!hasDomainLikeHostname(normalizedUrl)) {
        setInputError('Enter a valid URL, like x.com/user/status/123.')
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
    if (!isMounted || didInitial.current) return
    didInitial.current = true
    loadFromQuery(query.url)
  }, [isMounted, query.url, loadFromQuery])

  useEffect(() => {
    const onPopState = () => {
      loadFromQuery(new URLSearchParams(window.location.search).get('url'))
    }
    window.addEventListener('popstate', onPopState)
    return () => window.removeEventListener('popstate', onPopState)
  }, [loadFromQuery])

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
    setInputUrl,
    inputError,
    setInputError,
    currentUrl,
    result,
    error: shownError,
    isLoading,
    skipBlurRef,
    lastSubmittedRef,
    findVideo,
    handleBlur
  }
}
