const SDK_PREAMBLE_HEIGHT = 118
const DEFAULT_LANGUAGE = 'JavaScript'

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
