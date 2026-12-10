import Choose from 'components/elements/Choose'
import { Link } from 'components/elements/Link'
import Notification from 'components/elements/Notification/Notification'
import React, { useCallback, useState, useEffect, useRef } from 'react'
import { findDemoLinkByVariations } from 'helpers/demo-links'
import { hasDomainLikeHostname, normalizeUrl } from 'helpers/url-input'
import { urlVariations } from 'helpers/url-variations'
import { useQueryState } from 'components/hook/use-query-state'
import microlink from 'helpers/microlink'
import prependHttp from 'prepend-http'

const UNKNOWN_ERROR_TEXT = 'The URL has something weird.'

export const errorCopy = ({ description, more } = {}) => ({
  text: description || UNKNOWN_ERROR_TEXT,
  more,
  linkText: description ? 'Learn more.' : 'Report it.'
})

export const fetchErrorState = (silent, err) =>
  silent ? { status: 'initial' } : { status: 'error', error: err }

export const applyFetchError = (silent, err, setStatus, setError) => {
  const failure = fetchErrorState(silent, err)
  setStatus(failure.status)
  if (failure.error) setError(failure.error)
}

export const finishFetch = (generation, current, apply) => {
  if (generation !== current) return
  apply()
}

const ErrorMessage = error => {
  const { text, more, linkText } = errorCopy(error)

  return (
    <Notification.Error>
      <Choose>
        <Choose.When condition={!!more}>
          {text}{' '}
          <Link display='inline' href={more}>
            {linkText}
          </Link>
        </Choose.When>
        <Choose.Otherwise>{text}</Choose.Otherwise>
      </Choose>
    </Notification.Error>
  )
}

const fetchFromApi = (url, fromCache, opts) => {
  const variations = urlVariations(url)
  return fromCache(variations, opts) || microlink.request(url, opts)
}

const defaultFromCache = variations => findDemoLinkByVariations(variations)
const skipDemoCache = () => null
const withProtocol = url =>
  Array.isArray(url) ? url.map(prependHttp) : prependHttp(url)
const isValidQueryUrl = url => {
  const urls = Array.isArray(url) ? url : [url]
  return urls.every(value => hasDomainLikeHostname(normalizeUrl(value)))
}
const INVALID_URL_WARNING = 'The URL value is not valid'

const FetchProvider = ({ fromCache = defaultFromCache, mqlOpts, children }) => {
  const [status, setStatus] = useState('initial')
  const [response, setResponse] = useState({})
  const [error, setError] = useState(null)
  const [warning, setWarning] = useState(null)
  const [data, setData] = useState(null)
  const [query, setQuery] = useQueryState()

  const didInitialFetch = useRef(false)
  const warningId = useRef(0)
  const fetchGeneration = useRef(0)

  const fetchData = useCallback(
    async (url, opts) => {
      const generation = ++fetchGeneration.current
      const {
        queryUrl,
        syncQuery = true,
        silent = false,
        skipCache = false,
        ...fetchOpts
      } = opts || {}
      try {
        if (syncQuery) {
          didInitialFetch.current = true
          setQuery({ url: queryUrl || url, ...fetchOpts })
        }
        setError(null)
        setStatus('fetching')

        const doFetch = url =>
          fetchFromApi(url, skipCache ? skipDemoCache : fromCache, {
            ...mqlOpts,
            ...fetchOpts
          })

        const { data, response } = Array.isArray(url)
          ? await Promise.all(url.map(doFetch))
          : await doFetch(url)

        finishFetch(generation, fetchGeneration.current, () => {
          setStatus('fetched')
          setData(data)
          setResponse(response)
        })
      } catch (err) {
        finishFetch(generation, fetchGeneration.current, () => {
          console.error('FetchProvider:', err)
          setResponse({})
          applyFetchError(silent, err, setStatus, setError)
        })
      }
    },
    [setQuery, fromCache, mqlOpts]
  )

  const doFetch = (url, opts) => {
    setWarning(null)
    if (!url || !isValidQueryUrl(url)) {
      warningId.current += 1
      setWarning({ id: warningId.current, children: INVALID_URL_WARNING })
      return
    }
    return fetchData(url, opts)
  }

  useEffect(() => {
    if (didInitialFetch.current) return

    const { url, ...opts } = query
    if (!url) return

    didInitialFetch.current = true
    if (isValidQueryUrl(url)) {
      fetchData(withProtocol(url), { ...opts, queryUrl: url, syncQuery: false })
    }
  }, [query?.url, fetchData])

  return (
    <>
      {error ? <ErrorMessage {...error} /> : null}
      {!error && warning && (
        <Notification.Warning key={warning.id} {...warning} />
      )}
      {children({ status, doFetch, data, response, error, warning })}
    </>
  )
}

export default FetchProvider
