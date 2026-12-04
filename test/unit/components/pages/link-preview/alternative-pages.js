import { describe, expect, test, vi } from 'vitest'

import {
  DEFAULT_PLAN,
  pricePerThousand
} from '../../../../../src/helpers/pro-plans'
import {
  MICROLINK_FIELD_ROWS,
  MICROLINK_PRICE_PER_1000
} from '../../../../../src/components/pages/link-preview/alternative'
import * as renderkit from '../../../../../src/components/pages/renderkit/shared'
import * as linkpreview from '../../../../../src/components/pages/linkpreview/shared'
import * as opengraph from '../../../../../src/components/pages/opengraph/shared'

vi.mock('helpers/template', () => ({ template: value => value }))

const PAGES = [
  ['renderkit', renderkit],
  ['linkpreview', linkpreview],
  ['opengraph', opengraph]
]

const SOURCES = import.meta.glob(
  [
    '../../../../../src/components/pages/{renderkit,linkpreview,opengraph}/shared.js',
    '../../../../../src/components/pages/link-preview/alternative*.js',
    '../../../../../src/pages/alternative/{renderkit,linkpreview,opengraph}.js'
  ],
  { eager: true, query: '?raw', import: 'default' }
)

const MICROLINK_LITERALS = /\$49\b|46,000|\b1\.07\b|\b25 requests/

const competitorValue = (page, slug, feature) =>
  page.COMPARISON.rows.find(row => row.feature === feature)?.[slug]

const honestyText = page =>
  page.HONESTY.items.map(({ description }) => description).join(' ')

const faqText = page => page.FAQ_ITEMS.map(({ text }) => text).join(' ')

describe('link preview alternative pages', () => {
  test('Microlink is priced from the default plan', () => {
    expect(MICROLINK_PRICE_PER_1000).toBe(pricePerThousand(DEFAULT_PLAN, 'USD'))
    expect(MICROLINK_PRICE_PER_1000).toBe('1.07')
  })

  test('RenderKit figures come from its credit prices', () => {
    expect(renderkit.HOBBY_PER_1000).toBe('1.80')
    expect(renderkit.HOBBY_SCREENSHOT_PER_1000).toBe('3.60')
    expect(renderkit.GROWTH_PER_1000).toBe('1.16')
    expect(renderkit.GROWTH_SCREENSHOT_PER_1000).toBe('2.32')
    expect(renderkit.BUSINESS_PER_1000).toBe('0.53')
    expect(renderkit.BUSINESS_SCREENSHOT_PER_1000).toBe('1.05')
  })

  test('LinkPreview.net Pro fits 720,000 requests in a 30-day month', () => {
    expect(linkpreview.PRO_MONTHLY_CEILING).toBe('720,000')
  })

  test('OpenGraph.io figures come from its credit costs', () => {
    expect(opengraph.STATIC_PER_1000).toBe('0.50')
    expect(opengraph.JAVASCRIPT_PER_1000).toBe('5.00')
    expect(opengraph.SCREENSHOT_PER_1000).toBe('10.00')
    expect(opengraph.RESIDENTIAL_PER_1000).toBe('10.00')
    expect(opengraph.JAVASCRIPT_UNFURLS).toBe('5,000')
  })

  test('each hero states the Microlink side from the helpers', () => {
    expect(renderkit.HERO.caption).toContain(
      `$${MICROLINK_PRICE_PER_1000} per 1,000`
    )
    expect(opengraph.HERO.caption).toContain(
      `$${MICROLINK_PRICE_PER_1000} per 1,000`
    )
    expect(linkpreview.HERO.caption).toContain(
      `$${DEFAULT_PLAN.monthlyPrice.USD}`
    )
  })

  test('RenderKit lacks the fields its own page says it does not return', () => {
    for (const row of ['logo', 'oembed', 'twitter', 'palette']) {
      expect(
        competitorValue(
          renderkit,
          'renderkit',
          MICROLINK_FIELD_ROWS[row].feature
        ),
        row
      ).toBe(false)
    }
  })

  test('the honesty sections name where the competitor costs less', () => {
    expect(honestyText(renderkit)).toContain(`$${renderkit.BUSINESS_PER_1000}`)
    expect(honestyText(linkpreview)).toContain(linkpreview.PRO_MONTHLY_CEILING)
    expect(honestyText(opengraph)).toContain(`$${opengraph.STATIC_PER_1000}`)
  })

  test.each(PAGES)(
    '%s answers JavaScript rendering with prerender',
    (_, page) => {
      expect(faqText(page)).toMatch(/prerender parameter defaults to auto/)
    }
  )

  test.each(PAGES)('%s tracks its own CTAs', (slug, page) => {
    expect(page.HERO.slug).toBe(slug)
    expect(page.PRICE_COMPARISON.microlink.cta).toBe(
      `alternative-${slug}:pricing`
    )
    expect(page.CTA.cta).toBe(`alternative-${slug}:footer-cta`)
    expect(page.COMPARISON.competitorKey).toBe(slug)
  })

  test.each(PAGES)('%s keeps a FAQ of seven to nine questions', (_, page) => {
    expect(page.FAQ_ITEMS.length).toBeGreaterThanOrEqual(7)
    expect(page.FAQ_ITEMS.length).toBeLessThanOrEqual(9)
  })

  test.each(Object.entries(SOURCES))('%s has no em dash', (_, source) => {
    expect(source).not.toContain('—')
  })

  test.each(Object.entries(SOURCES))(
    '%s types no Microlink number',
    (_, source) => {
      expect(source).not.toMatch(MICROLINK_LITERALS)
    }
  )

  test.each(Object.entries(SOURCES))(
    '%s says the free endpoint, never keyless',
    (_, source) => {
      expect(source).not.toMatch(/\bkeyless\b/i)
    }
  )
})

describe('pricing copy credits each volume to its own price', () => {
  test('the OpenGraph.io note prices the Microlink volume at the Microlink plan', () => {
    const { note } = opengraph.PRICE_COMPARISON
    expect(note).toContain(`while $${DEFAULT_PLAN.monthlyPrice.USD} buys`)
  })

  test('the LinkPreview.net caption meters Enterprise by the minute', () => {
    const { caption } = linkpreview.HERO
    expect(caption).toContain(`${linkpreview.ENTERPRISE.name} by the minute`)
    expect(caption).not.toContain('every plan by the hour')
  })
})
