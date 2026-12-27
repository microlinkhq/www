import { useCallback } from 'react'

import {
  WEB_URL,
  useQueryLoad,
  useUrlRequest
} from 'components/hook/use-url-request'
import { fetchSitemapUrls } from 'helpers/get-sitemap-urls'
import { trackEvent } from 'helpers/gtag'

const INSPECT_EVENT = 'sitemap inspect'

const SITEMAP_REQUEST = {
  ...WEB_URL,
  emptyMessage: 'Enter a URL to inspect.',
  invalidMessage: 'Enter a valid URL format.',
  errorMessage: "We couldn't read this site's sitemap.",
  toQuery: url => ({ url }),
  request: url => fetchSitemapUrls(url)
}

export const useSitemapState = () => {
  const {
    query,
    setQuery,
    inputUrl,
    setInputUrl,
    inputError,
    setInputError,
    currentUrl,
    result: urls,
    error,
    isLoading,
    skipBlurRef,
    run,
    load,
    isCurrent,
    handleChange,
    handleKeyDown,
    handleBlur
  } = useUrlRequest(SITEMAP_REQUEST)

  const open = useCallback(
    url => {
      if (url) {
        run(url, { syncQuery: false })
        return
      }
      setInputUrl('')
      load()
    },
    [run, load, setInputUrl]
  )

  useQueryLoad({
    query,
    onOpen: useCallback(() => open(query.url), [open, query.url]),
    onPopState: useCallback(
      params => {
        const url = params.get('url') || ''
        setQuery(Object.fromEntries(params), { replace: true, navigate: false })
        if (isCurrent(url)) {
          setInputError('')
          return
        }
        open(url)
      },
      [isCurrent, open, setInputError, setQuery]
    )
  })

  const submitUrl = value => {
    trackEvent(INSPECT_EVENT)
    if (isCurrent(value) && urls && !error) return
    run(value)
  }

  return {
    inputUrl,
    inputError,
    urls,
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
      trackEvent(INSPECT_EVENT)
      skipBlurRef.current = true
      run(url)
    },
    retry: () => submitUrl(inputUrl || currentUrl)
  }
}
