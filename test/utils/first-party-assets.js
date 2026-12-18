const OWN_ASSET_ORIGIN = 'https://cdn.microlink.io/'
const INLINE_ASSET = 'data:'

const isFirstParty = url =>
  url.startsWith(OWN_ASSET_ORIGIN) || url.startsWith(INLINE_ASSET)

export const brandAssetUrls = node => {
  if (!node || typeof node !== 'object') return []
  return Object.entries(node).flatMap(([key, value]) => {
    if (key !== 'url') return brandAssetUrls(value)
    return value ? [value] : []
  })
}

export const thirdPartyUrls = urls => urls.filter(url => !isFirstParty(url))
