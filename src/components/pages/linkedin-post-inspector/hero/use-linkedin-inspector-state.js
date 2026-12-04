import { useCallback, useEffect, useRef, useState } from 'react'
import { useQueryState } from 'components/hook/use-query-state'
import { useForcedError } from 'components/hook/use-forced-error'
import { trackEvent } from 'helpers/gtag'
import { normalizeApiError } from 'helpers/api-error'
import { inspectLink, normalizeLink } from 'helpers/linkedin-post-inspector'

export const FETCH_FAILED = "We couldn't read the tags of this URL."
export const EMPTY_INPUT = 'Paste the URL you want to share on LinkedIn.'
export const INVALID_INPUT = 'Enter a valid URL, like example.com/blog/post.'
export const INSPECT_EVENT = 'linkedin post inspector inspect'

const queryOf = url => (url ? { url } : {})

const readLocation = () =>
  new URLSearchParams(window.location.search).get('url')

export const useLinkedInInspectorState = () => {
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

  const inspect = useCallback(
    async (rawUrl, { syncQuery = true } = {}) => {
      const trimmedValue = String(rawUrl ?? '').trim()
      if (!trimmedValue) {
        setInputError(EMPTY_INPUT)
        return
      }

      const url = normalizeLink(trimmedValue)
      if (url === null) {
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
      lastSubmittedRef.current = url

      if (syncQuery) setQuery(queryOf(trimmedValue))

      try {
        const data = await inspectLink(url)
        if (requestId !== requestIdRef.current) return
        setResult(data)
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
      requestIdRef.current += 1
      setInputUrl(url || '')
      setCurrentUrl('')
      setResult(null)
      setError(null)
      setInputError('')
      setIsLoading(false)
      lastSubmittedRef.current = ''
      if (url) inspect(url, { syncQuery: false })
    },
    [inspect]
  )

  useEffect(() => {
    if (didInitial.current) return
    didInitial.current = true
    loadFromQuery(query.url)
  }, [query.url, loadFromQuery])

  useEffect(() => {
    const onPopState = () => {
      const url = readLocation()
      setQuery(queryOf(url), { replace: true, navigate: false })
      loadFromQuery(url)
    }
    window.addEventListener('popstate', onPopState)
    return () => window.removeEventListener('popstate', onPopState)
  }, [setQuery, loadFromQuery])

  const submitUrl = value => {
    trackEvent(INSPECT_EVENT)
    const isShown =
      normalizeLink(value) === lastSubmittedRef.current && result && !shownError
    if (isShown) return
    inspect(value)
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
    trackEvent(INSPECT_EVENT)
    inspect(url)
  }

  const retry = () => inspect(currentUrl)

  const handleBlur = useCallback(event => {
    if (skipBlurRef.current) {
      skipBlurRef.current = false
      return
    }
    if (normalizeLink(event.target.value) === lastSubmittedRef.current) {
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
