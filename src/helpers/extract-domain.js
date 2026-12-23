export const hostnameOf = url => new URL(url).hostname.replace(/^www\./, '')

export const extractDomain = (url, fallback = url) => {
  try {
    return hostnameOf(url)
  } catch {
    return fallback
  }
}
