import { useCallback, useEffect, useRef, useState } from 'react'
import prependHttp from 'prepend-http'

import { useForcedError } from 'components/hook/use-forced-error'
import { useQueryState } from 'components/hook/use-query-state'
import { normalizeApiError } from 'helpers/api-error'
import { hasDomainLikeHostname } from 'helpers/url-input'

export const WEB_URL = {
  resolve: value => {
    const url = prependHttp(value)
    return hasDomainLikeHostname(url) ? url : null
  },
  keyOf: value => prependHttp(value.trim())
}

export const useUrlRequest = config => {
  const [query, setQuery] = useQueryState()
  const [inputUrl, setInputUrl] = useState('')
  const [inputError, setInputError] = useState('')
  const [currentUrl, setCurrentUrl] = useState('')
  const [result, setResult] = useState(null)
  const [requestError, setRequestError] = useState(null)
  const error = useForcedError(requestError)
  const [isLoading, setIsLoading] = useState(false)
  const skipBlurRef = useRef(false)
  const lastKeyRef = useRef('')
  const requestIdRef = useRef(0)

  useEffect(() => {
    setInputUrl(query.url || '')
  }, [query.url])

  const run = useCallback(
    async (rawUrl, { option, syncQuery = true } = {}) => {
      const url = String(rawUrl).trim()
      const target = url && config.resolve(url)
      if (!target) {
        setInputError(url ? config.invalidMessage : config.emptyMessage)
        return
      }

      const requestId = ++requestIdRef.current
      const isLatest = () => requestId === requestIdRef.current
      setInputError('')
      setRequestError(null)
      setResult(null)
      setIsLoading(true)
      setInputUrl(url)
      setCurrentUrl(url)
      lastKeyRef.current = config.keyOf(url, option)

      if (syncQuery) setQuery(config.toQuery(url, option))

      try {
        const nextResult = await config.request(target, option)
        if (isLatest()) setResult(nextResult)
      } catch (err) {
        if (!isLatest()) return
        setRequestError(normalizeApiError.fromMql(err, config.errorMessage))
      } finally {
        if (isLatest()) setIsLoading(false)
      }
    },
    [config, setQuery]
  )

  const load = useCallback(
    (url, option) => {
      requestIdRef.current += 1
      setCurrentUrl('')
      setResult(null)
      setRequestError(null)
      setInputError('')
      setIsLoading(false)
      lastKeyRef.current = ''
      if (url) run(url, { option, syncQuery: false })
    },
    [run]
  )

  const isCurrent = useCallback(
    (value, option) => config.keyOf(value, option) === lastKeyRef.current,
    [config]
  )

  return {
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
    handleChange: event => {
      setInputError('')
      setInputUrl(event.target.value)
    },
    handleKeyDown: event => {
      if (event.key !== 'Escape') return
      skipBlurRef.current = true
      setInputUrl(currentUrl)
      setInputError('')
      event.target.blur()
    },
    handleBlur: (event, option) => {
      if (skipBlurRef.current) {
        skipBlurRef.current = false
        return
      }
      if (isCurrent(event.target.value, option)) setInputError('')
    }
  }
}

export const useQueryLoad = ({ query, setQuery, onOpen, onPopState }) => {
  const didOpenRef = useRef(false)
  const answeredSearch = query && new URLSearchParams(query).toString()

  useEffect(() => {
    if (didOpenRef.current) return
    didOpenRef.current = true
    onOpen()
  }, [onOpen])

  useEffect(() => {
    const handlePopState = () => {
      const params = new URLSearchParams(window.location.search)
      if (params.toString() === answeredSearch) return
      setQuery?.(Object.fromEntries(params), { replace: true, navigate: false })
      onPopState(params)
    }
    window.addEventListener('popstate', handlePopState)
    return () => window.removeEventListener('popstate', handlePopState)
  }, [answeredSearch, onPopState, setQuery])
}
