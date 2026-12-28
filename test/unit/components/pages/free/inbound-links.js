import { describe, expect, test } from 'vitest'
import React from 'react'

import PricingFaq from '../../../../../src/components/pages/pricing/faq'
import { renderMarkup } from '../../../../utils/render-markup'

const visibleText = html => html.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ')

describe('sentences that link to the free APIs', () => {
  test('the pricing FAQ keeps the space before the link', () => {
    expect(visibleText(renderMarkup(<PricingFaq />))).toContain(
      'it covers every API. Sign up'
    )
  })
})
