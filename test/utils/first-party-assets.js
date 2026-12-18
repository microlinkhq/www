const OWN_ASSET_ORIGIN = 'https://cdn.microlink.io/'
const INLINE_ASSET = 'data:'

const isFirstParty = url =>
  url.startsWith(OWN_ASSET_ORIGIN) || url.startsWith(INLINE_ASSET)

export const brandAssetUrls = brand =>
  [
    ...Object.values(brand.logo ?? {}).map(variant => variant?.url),
    ...(brand.typography?.fonts ?? []).flatMap(font =>
      (font.files ?? []).map(file => file.url)
    )
  ].filter(Boolean)

export const thirdPartyUrls = urls => urls.filter(url => !isFirstParty(url))
