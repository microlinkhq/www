import microlink from './microlink'

export const BRAND_OPTIONS = { brand: true, meta: false }
export const COLOR_SCHEMES = ['light', 'dark']
export const DEFAULT_COLOR_SCHEME = 'light'

export const colorSchemeOf = value =>
  COLOR_SCHEMES.includes(value) ? value : DEFAULT_COLOR_SCHEME

const optionsFor = colorScheme =>
  colorScheme === DEFAULT_COLOR_SCHEME
    ? BRAND_OPTIONS
    : { ...BRAND_OPTIONS, colorScheme }

export class NoBrandError extends Error {
  constructor () {
    super('This page has no HTML design to read.')
    this.name = 'NoBrandError'
  }
}

export const fetchBrand = async (siteUrl, { colorScheme } = {}) => {
  const { data } = await microlink.request(
    siteUrl,
    optionsFor(colorSchemeOf(colorScheme))
  )
  if (!data?.brand) throw new NoBrandError()
  return data.brand
}
