export const UNAVATAR_TOKEN = 'pk_KV5QNd1MYyvoLZMkzLaikN'

export const UNAVATAR_FALLBACK =
  'data:image/gif;base64,R0lGODlhAQABAIAAAP///wAAACH5BAEAAAAALAAAAAABAAEAAAICRAEAOw=='

export const unavatarDomainUrl = domain =>
  `https://unavatar.io/domain/${domain}?token=${UNAVATAR_TOKEN}&fallback=${UNAVATAR_FALLBACK}`

const UNAVATAR_TOKEN_HOSTNAME = 'microlink.io'

const currentHostname = () =>
  typeof window === 'undefined' ? '' : window.location.hostname

export const domainIconUrl = (hostname, pageHostname = currentHostname()) => {
  const params = new URLSearchParams({ fallback: 'false' })
  if (pageHostname === UNAVATAR_TOKEN_HOSTNAME) {
    params.set('token', UNAVATAR_TOKEN)
  }
  return `https://unavatar.io/domain/${encodeURIComponent(hostname)}?${params}`
}
