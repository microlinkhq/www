import { describe, expect, test } from 'vitest'

import { planForVolume } from '../../../../../src/helpers/pro-plans'
import {
  BUNDLE_BREAK_EVEN,
  COMPARISON,
  CONTEXT_DEV_CARD_FOOTNOTE,
  FAQ_ITEMS,
  HONESTY,
  LOWEST_PER_THOUSAND,
  PLAN,
  PLAN_CONCURRENCY,
  PRICE_COMPARISON,
  WHY_SWITCH,
  bundleCost,
  formatPlanCost
} from '../../../../../src/components/pages/context-dev/shared'
import { renderMarkup } from '../../../../utils/render-markup'
import { faqText } from '../../../../utils/faq-text'

const normalize = text => text.replace(/\u00a0/g, ' ')
const plainText = node =>
  renderMarkup(node)
    .replace(/<[^>]+>/g, '')
    .replace(/\s+/g, ' ')
    .trim()

describe('Context.dev pricing and plan claims', () => {
  test('formatPlanCost discloses overage only when cost exceeds plan price', () => {
    expect(
      formatPlanCost({ plan: { name: 'Starter', price: 30 }, cost: 82 })
    ).toBe('Starter at $30 plus overage, $82/month')

    expect(formatPlanCost({ plan: { name: 'Pro', price: 90 }, cost: 90 })).toBe(
      'Pro at $90/month'
    )
  })

  test('reflects current Starter, Pro, Growth, and Scale plans and flat extra-credit pricing', () => {
    expect(PRICE_COMPARISON.competitor.name).toBe('Context.dev Starter')
    expect(PRICE_COMPARISON.competitor.price).toBe(30)
    expect(PRICE_COMPARISON.competitor.quota).toBe(20000)
    expect(PRICE_COMPARISON.competitor.checkedAt).toBe('2026-12-19')
    expect(PLAN_CONCURRENCY).toEqual({ starter: 60, pro: 100, scale: 400 })
    expect(LOWEST_PER_THOUSAND).toBe('0.65')

    const items = PRICE_COMPARISON.competitor.items.map(normalize)
    expect(items).toContain('$2 per 1,000 extra credits')
    expect(items).toContain('60 concurrent requests on this tier')
    expect(items).toContain('Brand 10, JSON 5, Enrich Person 20 credits')
    expect(items).toContain(
      '25,000 URLs with brand data need 275,000 credits: Growth at $350/month'
    )
    expect(items.join('\n')).not.toMatch(/Styleguide|Developer/)
  })

  test('discloses overage for both scrape-only and bundle FAQ pricing examples', () => {
    const pricingFaq = normalize(
      FAQ_ITEMS.find(item =>
        item.question.includes('pricing compare to Context.dev credits')
      ).text
    )

    expect(pricingFaq).toContain(
      'Plans run from $30/month for 20,000 credits to $650/month for 1,000,000'
    )
    expect(pricingFaq).toContain(
      'extra credits at $2 per 1,000 and 60 to 400 concurrent requests'
    )
    expect(pricingFaq).toContain(
      'its cheapest plan is Starter at $30 plus overage, $40/month against $99 on Microlink Pro'
    )
    expect(pricingFaq).toContain('Growth at $350/month against the same $99')
    expect(pricingFaq).not.toMatch(/Styleguide|Developer|Scale 2\.5M/)
  })

  test('never says Microlink needs the URL list from you', () => {
    const batch = HONESTY.items.find(({ title }) => title.includes('batch'))
    expect(batch.description).toContain(
      'lists the pages in the sitemap of a site, or the links of one page'
    )
    expect(batch.description).toContain(
      'follows their links when you set a depth'
    )
    expect(batch.description).not.toMatch(/URL list/)
  })

  test('compares Starter with the smallest Microlink plan that covers it', () => {
    expect(PRICE_COMPARISON.microlink.plan).toBe(PLAN)
    expect(PLAN).toBe(planForVolume(PRICE_COMPARISON.competitor.quota))
  })

  test('names the volumes where brand data costs less on Context.dev', () => {
    const microlinkCost = urls => planForVolume(urls).monthlyPrice.USD

    expect(BUNDLE_BREAK_EVEN).toBe(47636)
    expect(bundleCost(25000)).toBeGreaterThan(microlinkCost(25000))
    expect(bundleCost(25001)).toBeLessThan(microlinkCost(25001))
    expect(bundleCost(BUNDLE_BREAK_EVEN)).toBeLessThanOrEqual(
      microlinkCost(BUNDLE_BREAK_EVEN)
    )
    expect(bundleCost(BUNDLE_BREAK_EVEN + 1)).toBeGreaterThan(
      microlinkCost(BUNDLE_BREAK_EVEN + 1)
    )
  })

  test('describes the free tier by concurrent requests without a per-minute cap', () => {
    expect(normalize(CONTEXT_DEV_CARD_FOOTNOTE)).toBe(
      'Free: 1,000 credits/month, 2 concurrent requests.'
    )

    const freeTierRow = COMPARISON.rows.find(row =>
      normalize(row.feature).includes('Free tier')
    )
    expect(normalize(freeTierRow.note)).toContain('2 concurrent requests')
    expect(freeTierRow.note).not.toMatch(/requests\/minute|per minute/i)

    const rateLimitRow = COMPARISON.rows.find(row =>
      normalize(row.feature).includes('Rate limit')
    )
    expect(normalize(rateLimitRow.contextdev)).toBe('60 to 400 concurrent')
    expect(normalize(rateLimitRow.note)).toContain(
      '60 on Starter, 100 on Pro, up to 400 on Scale'
    )

    const allCopy = [
      ...FAQ_ITEMS.map(faqText),
      ...WHY_SWITCH.items.map(item => plainText(item.description)),
      ...HONESTY.items.map(item => item.description)
    ].join('\n')

    expect(allCopy).not.toMatch(
      /requests\/minute|requests per minute|Styleguide|\bDeveloper\b/
    )
  })
})
