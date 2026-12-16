export const DESIGN_MD_PATHS = ['/tools/design-md', '/tools/design-md/']

const OG_SERVICE = 'https://og.microlink.io/og'
const CANONICAL_PAGE = 'https://microlink.io/tools/design-md'
const CARD_META =
  /(<meta (?:property="og:image"|name="twitter:image") content=")[^"]*(")/g

const withProtocol = value =>
  /^https?:\/\//i.test(value) ? value : `https://${value}`

export const siteOf = value => {
  if (!value) return null
  try {
    const { hostname } = new URL(withProtocol(value.trim()))
    return hostname.includes('.') ? hostname.replace(/^www\./, '') : null
  } catch {
    return null
  }
}

export const cardUrl = site =>
  `${OG_SERVICE}?url=${encodeURIComponent(`${CANONICAL_PAGE}?url=${site}`)}`

const escapeAttribute = value =>
  value.replace(/&/g, '&amp;').replace(/"/g, '&quot;')

export const withCardImage = (html, image) =>
  html.replace(
    CARD_META,
    (_, open, close) => `${open}${escapeAttribute(image)}${close}`
  )
