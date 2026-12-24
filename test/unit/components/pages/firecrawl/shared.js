import { describe, expect, test } from 'vitest'

import {
  FAQ_ITEMS,
  HONESTY,
  LLM_FORMAT_PLAN_CREDITS,
  PLAN,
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

  test('compares Standard with the plan that covers its JSON pages', () => {
    const { microlink, competitor, note } = PRICE_COMPARISON

    expect(microlink.plan).toBe(PLAN)
    expect(PLAN.name).toBe('Pro')
    expect(LLM_FORMAT_PLAN_CREDITS).toBe(125000)
    expect(LLM_FORMAT_PLAN_CREDITS).toBeGreaterThan(competitor.quota)
    expect(competitor.items.map(itemText)).toContain(
      '25,000 pages as JSON: 125,000 credits, the $399 tier'
    )
    expect(normalize(note)).toContain('covers 20,000 pages')
  })

  test('says Firecrawl costs less for plain pages', () => {
    const plainPages =
      '100,000 a month fit in it at $99, and on Microlink they take Growth at $399'
    const proxyFaq = FAQ_ITEMS.find(({ question }) =>
      question.includes('enhanced proxy')
    )

    expect(normalize(PRICE_COMPARISON.note)).toContain(plainPages)
    expect(normalize(proxyFaq.text)).toContain(plainPages)
    expect(plainText(proxyFaq.answer).replace(/\u00a0/g, ' ')).toContain(
      plainPages
    )
    expect(normalize(HONESTY.items[0].description)).toContain(
      'Microlink Growth, the plan for that volume, is $399'
    )
  })
})
