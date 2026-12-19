import React from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { ServerLocation } from '@gatsbyjs/reach-router'
import { describe, expect, test } from 'vitest'

import {
  FAQ_ITEMS,
  PRICE_COMPARISON,
  WHY_SWITCH
} from '../../../../../src/components/pages/firecrawl/shared'

const textOf = node => {
  if (node?.missing) return node.text
  return typeof node === 'string'
    ? node
    : renderToStaticMarkup(
      <ServerLocation url='/'>{node}</ServerLocation>
    ).replace(/<[^>]+>/g, '')
}

const normalize = text => text.replace(/\u00a0/g, ' ')

describe('Firecrawl pricing claims', () => {
  test('does not claim 403 or 404 pages are billed while keeping rollover limits', () => {
    expect(PRICE_COMPARISON.competitor.checkedAt).toBe('2026-12-19')

    const items = PRICE_COMPARISON.competitor.items.map(item =>
      normalize(textOf(item))
    )
    expect(items).toContain('Unused credits don’t roll over')

    const flatPricingCard = normalize(textOf(WHY_SWITCH.items[0].description))
    expect(flatPricingCard).toContain(
      'Below Scale, unused credits expire monthly.'
    )

    const allCopy = [
      ...items,
      ...WHY_SWITCH.items.map(item => textOf(item.description)),
      ...FAQ_ITEMS.map(item => item.text)
    ].join('\n')

    expect(allCopy).not.toMatch(/\b401\b|\b403\b|\b404\b|\b429\b/)
  })
})
