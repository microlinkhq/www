const SDK_PREAMBLE_HEIGHT = 118
const DEFAULT_LANGUAGE = 'JavaScript'
const SNIPPET_LINE_HEIGHT = 30
const SNIPPET_TOOLBAR_HEIGHT = 56
const SNIPPET_MIN_HEIGHT = 180

export const getDefaultLanguage = availableLanguages =>
  availableLanguages.includes(DEFAULT_LANGUAGE)
    ? DEFAULT_LANGUAGE
    : availableLanguages[0] || ''

export const getApiQuery = ({ url, mqlOpts }) => {
  const queryParams = new URLSearchParams()
  queryParams.set('url', url)
  Object.entries(mqlOpts).forEach(([key, value]) => {
    if (key === 'apiKey') return
    if (typeof value === 'object' && value !== null) {
      queryParams.set(key, JSON.stringify(value))
    } else {
      queryParams.set(key, String(value))
    }
  })
  return queryParams.toString()
}

export const getEditorHeight = ({ height, isExpanded }) => {
  const collapsedHeight = height + SDK_PREAMBLE_HEIGHT
  return `${isExpanded ? collapsedHeight * 2 : collapsedHeight}px`
}

export const getSnippetHeight = ({ snippet, isExpanded }) => {
  const collapsedHeight = Math.max(
    snippet.split('\n').length * SNIPPET_LINE_HEIGHT + SNIPPET_TOOLBAR_HEIGHT,
    SNIPPET_MIN_HEIGHT
  )
  return `${isExpanded ? collapsedHeight * 2 : collapsedHeight}px`
}
