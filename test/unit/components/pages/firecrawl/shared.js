import { describe, expect, test } from 'vitest'

import {
  COMPARISON,
  FAQ_ITEMS,
  LIVE_MARKDOWN_URL,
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

describe('Firecrawl comparison rows', () => {
  const rowFor = feature =>
    COMPARISON.rows.find(row =>
      normalize(row.feature)
        .replace(/\u2011/g, '-')
        .startsWith(feature)
    )

  test.each(['One-line GET endpoint', 'PDF generation', 'Async jobs'])(
    '%s is available on both sides, with a note on the difference',
    feature => {
      const row = rowFor(feature)
      expect(row).toMatchObject({ microlink: true, firecrawl: true })
      expect(plainText(row.note)).not.toBe('')
    }
  )

  test('the caption counts the closing rows only Firecrawl has', () => {
    const firecrawlOnly = row => row.firecrawl === true && !row.microlink
    const lastShared = COMPARISON.rows.findLastIndex(row => !firecrawlOnly(row))
    expect(COMPARISON.rows.slice(lastShared + 1)).toHaveLength(4)
    expect(plainText(COMPARISON.caption)).toContain('last four rows')
  })
})

describe('Firecrawl live demo', () => {
  test('links an absolute target, which the API requires', () => {
    const target = new URL(LIVE_MARKDOWN_URL).pathname.slice(1)
    expect(target).toBe('https://www.firecrawl.dev')
  })
})
