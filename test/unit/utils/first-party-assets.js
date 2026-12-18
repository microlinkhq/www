import { expect, test } from 'vitest'

import { brandAssetUrls, thirdPartyUrls } from '../../utils/first-party-assets'

test('collects every asset url of a brand, wherever it is nested', () => {
  const brand = {
    name: 'Acme',
    logo: { icon: { url: 'icon' }, wordmark: null, dark: { url: null } },
    typography: { fonts: [{ files: [{ url: 'font' }] }, { family: 'system' }] },
    favicon: { url: 'favicon' }
  }
  expect(brandAssetUrls(brand)).toEqual(['icon', 'font', 'favicon'])
})

test('collects the urls a css value loads', () => {
  const brand = {
    components: {
      button: { background: 'url("double"), URL( \'single\' )', radius: 4 },
      card: { background: 'linear-gradient(red, blue), url(bare)' }
    }
  }
  expect(brandAssetUrls(brand)).toEqual(['double', 'single', 'bare'])
})

test('reports the urls served by someone else', () => {
  const thirdParty = [
    'https://vercel.com/static/bimi.svg',
    'https://cdn.microlink.io.example.com/logo.svg',
    '//vercel.com/font.woff2'
  ]
  const urls = [
    'https://cdn.microlink.io/logos/vercel.svg',
    'data:image/svg+xml;base64,PHN2Zy8+',
    ...thirdParty
  ]
  expect(thirdPartyUrls(urls)).toEqual(thirdParty)
})
