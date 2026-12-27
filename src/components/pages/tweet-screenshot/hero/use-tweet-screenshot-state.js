import { useCallback, useState } from 'react'

import { useQueryLoad, useUrlRequest } from 'components/hook/use-url-request'
import { trackEvent } from 'helpers/gtag'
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

const toQuery = (url, theme) => (url ? { url, theme } : { theme })

const CAPTURE_REQUEST = {
  resolve: postIdOf,
  keyOf: (value, theme) => `${postIdOf(value)}:${theme}`,
  emptyMessage: EMPTY_INPUT,
  invalidMessage: INVALID_INPUT,
  errorMessage: FETCH_FAILED,
  toQuery,
  request: (id, theme) => fetchTweetScreenshot({ id, theme })
}

export const useTweetScreenshotState = () => {
  const [theme, setTheme] = useState(DEFAULT_THEME)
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
  } = useUrlRequest(CAPTURE_REQUEST)

  const open = useCallback(
    (url, nextTheme) => {
      setInputUrl(url || '')
      setTheme(nextTheme)
      load(url, nextTheme)
    },
    [load, setInputUrl]
  )

  useQueryLoad({
    query,
    onOpen: useCallback(
      () => open(query.url, themeOf(query.theme)),
      [open, query.url, query.theme]
    ),
    onPopState: useCallback(
      params => {
        const url = params.get('url') || ''
        const nextTheme = themeOf(params.get('theme'))
        setQuery(Object.fromEntries(params), { replace: true, navigate: false })
        if (isCurrent(url, nextTheme)) {
          setTheme(nextTheme)
          return
        }
        open(url, nextTheme)
      },
      [isCurrent, open, setQuery]
    )
  })

  const submitUrl = (value, nextTheme) => {
    trackEvent(CAPTURE_EVENT)
    if (isCurrent(value, nextTheme) && result?.found && !error) return
    run(value, { option: nextTheme })
  }

  return {
    inputUrl,
    inputError,
    currentUrl,
    theme,
    result,
    error,
    isLoading,
    handleChange,
    handleKeyDown,
    handleBlur: event => handleBlur(event, theme),
    handleSubmit: event => {
      event.preventDefault()
      skipBlurRef.current = true
      if (postIdOf(inputUrl) === null) event.currentTarget.elements.url.focus()
      submitUrl(inputUrl, theme)
    },
    handleTheme: nextTheme => {
      if (nextTheme === theme) return
      setTheme(nextTheme)
      if (!currentUrl) return setQuery({ theme: nextTheme })
      const draft = inputUrl.trim()
      if (draft && postIdOf(draft) !== postIdOf(currentUrl)) {
        return setQuery(toQuery(currentUrl, nextTheme))
      }
      submitUrl(currentUrl, nextTheme)
    },
    handleExample: url => {
      trackEvent(CAPTURE_EVENT)
      run(url, { option: theme })
    },
    retry: () => submitUrl(currentUrl, theme)
  }
}
