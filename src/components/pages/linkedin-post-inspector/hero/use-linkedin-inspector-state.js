import { useCallback } from 'react'

import { useQueryLoad, useUrlRequest } from 'components/hook/use-url-request'
import { trackEvent } from 'helpers/gtag'
import { inspectLink, normalizeLink } from 'helpers/linkedin-post-inspector'

export const FETCH_FAILED = "We couldn't read the tags of this URL."
export const EMPTY_INPUT = 'Paste the URL you want to share on LinkedIn.'
export const INVALID_INPUT = 'Enter a valid URL, like example.com/blog/post.'
export const INSPECT_EVENT = 'linkedin post inspector inspect'

const toQuery = url => (url ? { url } : {})

const INSPECT_REQUEST = {
  resolve: normalizeLink,
  keyOf: value => normalizeLink(value),
  emptyMessage: EMPTY_INPUT,
  invalidMessage: INVALID_INPUT,
  errorMessage: FETCH_FAILED,
  toQuery,
  request: url => inspectLink(url)
}

export const useLinkedInInspectorState = () => {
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
  } = useUrlRequest(INSPECT_REQUEST)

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
      if (normalizeLink(inputUrl) === null) {
        event.currentTarget.elements.url.focus()
      }
      trackEvent(INSPECT_EVENT)
      run(inputUrl)
    },
    handleExample: url => {
      trackEvent(INSPECT_EVENT)
      run(url)
    },
    retry: () => run(currentUrl)
  }
}
