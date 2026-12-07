import { useCallback, useEffect, useRef, useState } from 'react'
import { useQueryState } from 'components/hook/use-query-state'
import { useForcedError } from 'components/hook/use-forced-error'
import { trackEvent } from 'helpers/gtag'
import { normalizeApiError } from 'helpers/api-error'
import {
  DEFAULT_THEME,
  fetchTweetScreenshot,
  postIdOf,
  themeOf
} from 'helpers/tweet-screenshot'

export const FETCH_FAILED = "We couldn't capture this post."
export const EMPTY_INPUT = 'Paste the link to a post on X.'
export const INVALID_INPUT =
  'Enter the link to a single post, like x.com/user/status/123.'
export const CAPTURE_EVENT = 'tweet screenshot capture'

const queryOf = (url, theme) => (url ? { url, theme } : { theme })

const readLocation = () => {
  const params = new URLSearchParams(window.location.search)
  return { url: params.get('url'), theme: themeOf(params.get('theme')) }
}

export const useTweetScreenshotState = () => {
  const [query, setQuery] = useQueryState()
  const [inputUrl, setInputUrl] = useState('')
  const [inputError, setInputError] = useState('')
  const [currentUrl, setCurrentUrl] = useState('')
  const [theme, setTheme] = useState(DEFAULT_THEME)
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

  const capture = useCallback(
    async (rawUrl, nextTheme, { syncQuery = true } = {}) => {
      const trimmedValue = rawUrl.trim()
      if (!trimmedValue) {
        setInputError(EMPTY_INPUT)
        return
      }

      const id = postIdOf(trimmedValue)
      if (id === null) {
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
      setTheme(nextTheme)
      lastSubmittedRef.current = `${id}:${nextTheme}`

      if (syncQuery) setQuery(queryOf(trimmedValue, nextTheme))

      try {
        const shot = await fetchTweetScreenshot({ id, theme: nextTheme })
        if (requestId !== requestIdRef.current) return
        setResult(shot)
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
    ({ url, theme: queryTheme }) => {
      requestIdRef.current += 1
      setInputUrl(url || '')
      setCurrentUrl('')
      setTheme(queryTheme)
      setResult(null)
      setError(null)
      setInputError('')
      setIsLoading(false)
      lastSubmittedRef.current = ''
      if (url) capture(url, queryTheme, { syncQuery: false })
    },
    [capture]
  )

  useEffect(() => {
    if (didInitial.current) return
    didInitial.current = true
    loadFromQuery({ url: query.url, theme: themeOf(query.theme) })
  }, [query.url, query.theme, loadFromQuery])

  useEffect(() => {
    const onPopState = () => {
      const next = readLocation()
      setQuery(queryOf(next.url, next.theme), {
        replace: true,
        navigate: false
      })
      loadFromQuery(next)
    }
    window.addEventListener('popstate', onPopState)
    return () => window.removeEventListener('popstate', onPopState)
  }, [setQuery, loadFromQuery])

  const submitUrl = (value, nextTheme) => {
    trackEvent(CAPTURE_EVENT)
    const isShown =
      `${postIdOf(value)}:${nextTheme}` === lastSubmittedRef.current &&
      result?.found &&
      !shownError
    if (isShown) return
    capture(value, nextTheme)
  }

  const handleSubmit = event => {
    event.preventDefault()
    skipBlurRef.current = true
    if (postIdOf(inputUrl) === null) event.currentTarget.elements.url.focus()
    submitUrl(inputUrl, theme)
  }

  const handleChange = event => {
    setInputError('')
    setInputUrl(event.target.value)
  }

  const handleKeyDown = event => {
    if (event.key !== 'Escape') return
    skipBlurRef.current = true
    setInputUrl(currentUrl)
    setInputError('')
    event.target.blur()
  }

  const handleTheme = nextTheme => {
    if (nextTheme === theme) return
    setTheme(nextTheme)
    if (!currentUrl) return setQuery({ theme: nextTheme })
    const draft = inputUrl.trim()
    if (draft && postIdOf(draft) !== postIdOf(currentUrl)) {
      return setQuery(queryOf(currentUrl, nextTheme))
    }
    submitUrl(currentUrl, nextTheme)
  }

  const handleExample = url => {
    trackEvent(CAPTURE_EVENT)
    capture(url, theme)
  }

  const retry = () => submitUrl(currentUrl, theme)

  const handleBlur = useCallback(
    event => {
      if (skipBlurRef.current) {
        skipBlurRef.current = false
        return
      }
      const shown = `${postIdOf(event.target.value)}:${theme}`
      if (shown === lastSubmittedRef.current) setInputError('')
    },
    [theme]
  )

  return {
    inputUrl,
    inputError,
    currentUrl,
    theme,
    result,
    error: shownError,
    isLoading,
    handleSubmit,
    handleChange,
    handleKeyDown,
    handleBlur,
    handleTheme,
    handleExample,
    retry
  }
}
