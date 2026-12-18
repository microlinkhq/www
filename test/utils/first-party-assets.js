const OWN_ASSET_ORIGIN = 'https://cdn.microlink.io/'
const INLINE_ASSET = 'data:'
const CSS_URL_ARGUMENT = /url\(\s*(?:"([^"]*)"|'([^']*)'|([^\s"')]+))/
const QUOTED_REMOTE_ADDRESS = /["']((?:https?:)?\/\/[^"']*)["']/
const CSS_ASSET_REFERENCE = new RegExp(
  `${CSS_URL_ARGUMENT.source}|${QUOTED_REMOTE_ADDRESS.source}`,
  'gi'
)

const isFirstParty = url =>
  url.startsWith(OWN_ASSET_ORIGIN) || url.startsWith(INLINE_ASSET)

const cssUrls = value =>
  Array.from(value.matchAll(CSS_ASSET_REFERENCE), ([, ...captures]) =>
    captures.find(Boolean)
  ).filter(Boolean)

export const brandAssetUrls = node => {
  if (typeof node === 'string') return cssUrls(node)
  if (!node) return []
  return Object.entries(node).flatMap(([key, value]) =>
    key === 'url' && value ? [value] : brandAssetUrls(value)
  )
}

export const thirdPartyUrls = urls => urls.filter(url => !isFirstParty(url))
