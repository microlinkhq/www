import { expect, test } from 'vitest'

import {
  featurePath,
  getFeature
} from '../../../../../src/components/patterns/FeatureStory/features'

test('a feature lives under /features', () => {
  expect(featurePath(getFeature('proxy'))).toBe('/features/proxy')
})

test('scraping links to its own product page', () => {
  expect(featurePath(getFeature('scraping'))).toBe('/scraping')
})
