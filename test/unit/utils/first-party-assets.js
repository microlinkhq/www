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
      card: {
        background: 'linear-gradient(red, blue), url( bare ), url(tight)'
      }
    }
  }
  expect(brandAssetUrls(brand)).toEqual(['double', 'single', 'bare', 'tight'])
})

test('collects the remote addresses a css value loads without url()', () => {
  const background = [
    'image-set("https://a.test/1" 1x, \'HTTP://a.test/2\' 2x)',
    '-webkit-image-set("//a.test/3" type("image/avif"))'
  ].join(', ')
  expect(brandAssetUrls({ background })).toEqual([
    'https://a.test/1',
    'HTTP://a.test/2',
    '//a.test/3'
  ])
})

test('reads a quoted css url whole', () => {
  const inline = "data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg'/>"
  const background = `url("${inline}"), url('a)"b'), url("")`
  expect(brandAssetUrls({ background })).toEqual([inline, 'a)"b'])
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
