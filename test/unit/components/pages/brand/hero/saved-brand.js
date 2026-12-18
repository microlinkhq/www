import { expect, test } from 'vitest'

import savedBrand from '../../../../../../src/components/pages/brand/hero/saved-brand.json'

const OWN_ASSET_ORIGIN = 'https://cdn.microlink.io/'
const INLINE_ASSET = 'data:'

const assetUrls = ({ brand }) => [
  ...Object.values(brand.logo ?? {}).map(variant => variant?.url),
  ...(brand.typography?.fonts ?? []).flatMap(font =>
    (font.files ?? []).map(file => file.url)
  )
]

test('the saved brand loads no asset from a third party on first paint', () => {
  const urls = assetUrls(savedBrand).filter(Boolean)
  expect(urls.length).toBeGreaterThan(0)
  const thirdParty = urls.filter(
    url => !url.startsWith(OWN_ASSET_ORIGIN) && !url.startsWith(INLINE_ASSET)
  )
  expect(thirdParty).toEqual([])
})
