import microlink from './microlink'

export const BRAND_OPTIONS = { brand: true, meta: false }

export class NoBrandError extends Error {
  constructor () {
    super('This page has no HTML design to read.')
    this.name = 'NoBrandError'
  }
}

export const fetchBrand = async siteUrl => {
  const { data } = await microlink.request(siteUrl, BRAND_OPTIONS)
  if (!data?.brand) throw new NoBrandError()
  return data.brand
}
