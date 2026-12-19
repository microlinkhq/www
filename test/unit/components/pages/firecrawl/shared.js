import { describe, expect, test } from 'vitest'

import {
  FAQ_ITEMS,
  PRICE_COMPARISON,
  WHY_SWITCH
} from '../../../../../src/components/pages/firecrawl/shared'
import { renderMarkup } from '../../../../utils/render-markup'

const normalize = text => text.replace(/\u00a0/g, ' ')
const plainText = node =>
  renderMarkup(node)
    .replace(/<[^>]+>/g, '')
    .replace(/\s+/g, ' ')
    .trim()
const itemText = item => normalize(item.missing ? item.text : item)

describe('Firecrawl pricing claims', () => {
  test('does not claim 403 or 404 pages are billed while keeping rollover limits', () => {
    expect(PRICE_COMPARISON.competitor.checkedAt).toBe('2026-12-19')

    const items = PRICE_COMPARISON.competitor.items.map(itemText)
    expect(items).toContain('Unused credits don’t roll over')

    const flatPricingCard = plainText(WHY_SWITCH.items[0].description)
    expect(flatPricingCard).toContain(
      'Below Scale, unused credits expire monthly.'
    )

    const allCopy = [
      ...items,
      ...WHY_SWITCH.items.map(item => plainText(item.description)),
      ...FAQ_ITEMS.flatMap(item =>
        item.answer ? [item.text, plainText(item.answer)] : [item.text]
      )
    ].join('\n')

    expect(allCopy).not.toMatch(/\b401\b|\b403\b|\b404\b|\b429\b/)
  })
})
