export const DESIGN_MD_PATH = '/tools/design-md'

const OG_SERVICE = 'https://og.microlink.io/og'
const CANONICAL_PAGE = `https://microlink.io${DESIGN_MD_PATH}`
const HOSTNAME = /^[a-z0-9-]+(\.[a-z0-9-]+)*\.[a-z][a-z0-9-]*$/
const LOCAL_SUFFIXES = ['localhost', 'local', 'internal']

const isLocal = host =>
  LOCAL_SUFFIXES.some(suffix => host === suffix || host.endsWith(`.${suffix}`))
const CARD_META =
  /(<meta (?:property="og:image"|name="twitter:image"|name="image"|itemProp="image") content=")[^"]*(")/g

const withProtocol = value =>
  /^https?:\/\//i.test(value) ? value : `https://${value}`

const withoutWww = hostname => {
  const host = hostname.replace(/^www\./, '')
  return host.includes('.') ? host : hostname
}

export const siteOf = value => {
  if (!value) return null
  try {
    const { hostname } = new URL(withProtocol(value.trim()))
    const site = withoutWww(hostname)
    return HOSTNAME.test(site) && !isLocal(site) ? site : null
  } catch {
    return null
  }
}

export const cardUrl = site =>
  `${OG_SERVICE}?url=${encodeURIComponent(
    `${CANONICAL_PAGE}?url=${encodeURIComponent(site)}`
  )}`

const escapeAttribute = value =>
  value.replace(/&/g, '&amp;').replace(/"/g, '&quot;')

export const withCardImage = (html, image) =>
  html.replace(
    CARD_META,
    (_, open, close) => `${open}${escapeAttribute(image)}${close}`
  )
