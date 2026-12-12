export const UNAVATAR_TOKEN = 'pk_KV5QNd1MYyvoLZMkzLaikN'

export const UNAVATAR_FALLBACK =
  'data:image/gif;base64,R0lGODlhAQABAIAAAP///wAAACH5BAEAAAAALAAAAAABAAEAAAICRAEAOw=='

export const unavatarDomainUrl = domain =>
  `https://unavatar.io/domain/${domain}?token=${UNAVATAR_TOKEN}&fallback=${UNAVATAR_FALLBACK}`
