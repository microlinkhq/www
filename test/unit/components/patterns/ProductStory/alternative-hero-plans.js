import React from 'react'
import { describe, expect, test } from 'vitest'

import { AlternativeHeroPlans } from '../../../../../src/components/patterns/ProductStory/alternative-hero-plans'
import { missing } from '../../../../../src/components/patterns/ProductStory/price-comparison'
import { renderMarkup } from '../../../../utils/render-markup'

const html = renderMarkup(
  <AlternativeHeroPlans
    microlink={{ facts: ['One call'], footnote: 'Free key.' }}
    competitor={{
      name: 'Acme',
      amount: '1+',
      facts: ['Two formats', missing('Two calls')],
      footnote: 'Credits expire.'
    }}
  />
)
const [microlink, competitor] = html.split('>Acme<')

describe('alternative hero plans', () => {
  test('features only the Microlink card', () => {
    expect(html.match(/data-featured/g)).toHaveLength(1)
    expect(microlink).toContain('data-featured="true"')
  })

  test('labels each amount with its unit', () => {
    expect(microlink).toMatch(/>1<span[^>]*>\u00a0request</)
    expect(competitor).toMatch(/>1\+<span[^>]*>\u00a0credits</)
  })

  test('marks a missing fact with a minus and the rest with a check', () => {
    expect(microlink.match(/lucide-check/g)).toHaveLength(1)
    expect(competitor.match(/lucide-check/g)).toHaveLength(1)
    expect(competitor.match(/lucide-minus/g)).toHaveLength(1)
    expect(competitor.indexOf('lucide-minus')).toBeLessThan(
      competitor.indexOf('Two calls')
    )
  })
})
