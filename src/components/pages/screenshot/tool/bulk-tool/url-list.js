import isUrl from 'is-url-http/lightweight'
import prependHttp from 'prepend-http'

export const MAX_URLS = 25

export const parseUrls = text => {
  if (!text || !text.trim()) return []
  return [
    ...new Set(
      text
        .split(/[\n,]+/)
        .map(s => s.trim())
        .filter(Boolean)
    )
  ]
}

export const validateUrls = detectedUrls => {
  if (detectedUrls.length === 0) {
    return { error: 'Please enter at least one URL' }
  }

  if (detectedUrls.length > MAX_URLS) {
    return {
      error: `Maximum ${MAX_URLS} URLs allowed. You entered ${detectedUrls.length}.`
    }
  }

  const normalized = detectedUrls.map(u => prependHttp(u.trim()))
  const invalid = normalized.filter(u => !isUrl(u))

  if (invalid.length > 0) {
    return {
      error:
        invalid.length === 1
          ? `"${invalid[0]}" is not a valid URL`
          : `${invalid.length} invalid URLs found. Please check your list.`
    }
  }

  return { normalized }
}
