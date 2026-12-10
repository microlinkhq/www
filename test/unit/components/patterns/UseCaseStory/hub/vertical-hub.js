import { describe, expect, test, vi } from 'vitest'

import { productLinkLabelOf } from '../../../../../../src/components/patterns/UseCaseStory/hub/vertical-hub'
import { VERTICALS } from '../../../../../../src/components/patterns/UseCaseStory/use-cases'

vi.mock('components/patterns/Layout', () => ({ default: () => null }))

describe('productLinkLabelOf', () => {
  test('names the product link after its own label when a vertical has one', () => {
    const social = VERTICALS.find(({ slug }) => slug === 'social-media')
    expect(productLinkLabelOf(social)).toBe('Metadata API')
  })

  test('names the product link after the product otherwise', () => {
    expect(productLinkLabelOf({ product: 'Screenshot API' })).toBe(
      'Screenshot API'
    )
  })
})
