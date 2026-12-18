import { expect, test } from 'vitest'

import savedBrand from '../../../../../../src/components/pages/brand/hero/saved-brand.json'
import {
  brandAssetUrls,
  thirdPartyUrls
} from '../../../../../utils/first-party-assets'

test('the saved brand loads no asset from a third party on first paint', () => {
  const urls = brandAssetUrls(savedBrand.brand)
  expect(urls.length).toBeGreaterThan(0)
  expect(thirdPartyUrls(urls)).toEqual([])
})
