import { useCallback } from 'react'

import {
  WEB_URL,
  useQueryLoad,
  useUrlRequest
} from 'components/hook/use-url-request'
import { trackEvent } from 'helpers/gtag'
import { fetchVideo } from 'helpers/video-downloader'

export const FETCH_FAILED = "We couldn't read this page."
export const EMPTY_INPUT = 'Paste a link to a page with a video.'
export const INVALID_INPUT = 'Enter a valid URL, like x.com/user/status/123.'
export const FETCH_EVENT = 'video downloader fetch'

const toQuery = url => (url ? { url } : {})

const VIDEO_REQUEST = {
  ...WEB_URL,
  emptyMessage: EMPTY_INPUT,
  invalidMessage: INVALID_INPUT,
  errorMessage: FETCH_FAILED,
  toQuery,
  request: url => fetchVideo(url)
}

export const useVideoDownloaderState = () => {
  const {
    query,
    setQuery,
    inputUrl,
    setInputUrl,
    inputError,
    currentUrl,
    result,
    error,
    isLoading,
    skipBlurRef,
    run,
    load,
    isCurrent,
    handleChange,
    handleKeyDown,
    handleBlur
  } = useUrlRequest(VIDEO_REQUEST)

  const open = useCallback(
    url => {
      setInputUrl(url || '')
      load(url)
    },
    [load, setInputUrl]
  )

  useQueryLoad({
    query,
    onOpen: useCallback(() => open(query.url), [open, query.url]),
    onPopState: useCallback(
      params => {
        const url = params.get('url') || ''
        setQuery(Object.fromEntries(params), { replace: true, navigate: false })
        if (isCurrent(url)) return
        open(url)
      },
      [isCurrent, open, setQuery]
    )
  })

  const submitUrl = value => {
    trackEvent(FETCH_EVENT)
    if (isCurrent(value) && result && !error) return
    run(value)
  }

  return {
    inputUrl,
    inputError,
    currentUrl,
    result,
    error,
    isLoading,
    handleChange,
    handleKeyDown,
    handleBlur,
    handleSubmit: event => {
      event.preventDefault()
      skipBlurRef.current = true
      submitUrl(inputUrl)
    },
    handleExample: url => {
      trackEvent(FETCH_EVENT)
      run(url)
    },
    retry: () => submitUrl(currentUrl)
  }
}
