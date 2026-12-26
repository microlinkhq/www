import { useCallback } from 'react'

import {
  WEB_URL,
  useQueryLoad,
  useUrlRequest
} from 'components/hook/use-url-request'
import { trackEvent } from 'helpers/gtag'
import { fetchImages } from 'helpers/image-extractor'

export const FETCH_FAILED = 'We couldn’t open this page.'
export const EMPTY_INPUT = 'Paste the link of a page with images.'
export const INVALID_INPUT = 'Enter a valid URL, like example.com/gallery.'
export const FETCH_EVENT = 'image extractor fetch'

const toQuery = url => (url ? { url } : {})

const IMAGES_REQUEST = {
  ...WEB_URL,
  emptyMessage: EMPTY_INPUT,
  invalidMessage: INVALID_INPUT,
  errorMessage: FETCH_FAILED,
  toQuery,
  request: url => fetchImages(url)
}

export const useImageExtractorState = () => {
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
    handleChange,
    handleKeyDown,
    handleBlur
  } = useUrlRequest(IMAGES_REQUEST)

  const open = useCallback(
    url => {
      setInputUrl(url || '')
      load(url)
    },
    [load, setInputUrl]
  )

  useQueryLoad({
    onOpen: useCallback(() => open(query.url), [open, query.url]),
    onPopState: useCallback(
      params => {
        const url = params.get('url') || ''
        if (isCurrent(url)) return
        setQuery(toQuery(url), { replace: true, navigate: false })
        open(url)
      },
      [isCurrent, open, setQuery]
    )
  })

  const submitUrl = value => {
    trackEvent(FETCH_EVENT)
    if (isCurrent(value) && !error) {
      setInputUrl(value)
      setInputError('')
      return
    }
    run(value)
  }

  return {
    inputUrl,
    inputError,
    currentUrl,
    images: result,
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
    handleExample: submitUrl,
    retry: () => submitUrl(currentUrl)
  }
}
