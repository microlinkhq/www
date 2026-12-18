import { expect, test } from 'vitest'

import exampleLight from '../../../../../../src/components/pages/design-md/example/light.json'
import exampleDark from '../../../../../../src/components/pages/design-md/example/dark.json'
import {
  brandAssetUrls,
  thirdPartyUrls
} from '../../../../../utils/first-party-assets'

test.each([
  ['light', exampleLight],
  ['dark', exampleDark]
])(
  'the %s design-md example loads no asset from a third party on first paint',
  (_, example) => {
    const urls = brandAssetUrls(example)
    expect(urls.length).toBeGreaterThan(0)
    expect(thirdPartyUrls(urls)).toEqual([])
  }
)
