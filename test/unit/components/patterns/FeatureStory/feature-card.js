import React from 'react'
import { expect, test } from 'vitest'

import { getFeature } from '../../../../../src/components/patterns/FeatureStory/features'
import { FeatureCard } from '../../../../../src/components/patterns/FeatureStory/landing/feature-card'
import { renderMarkup } from '../../../../utils/render-markup'

test.each([
  ['proxy', '/features/proxy'],
  ['scraping', '/scraping']
])('the %s card links to %s', (slug, href) => {
  expect(renderMarkup(<FeatureCard feature={getFeature(slug)} />)).toContain(
    `href="${href}"`
  )
})
