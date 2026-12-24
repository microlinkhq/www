import { describe, expect, test, vi } from 'vitest'

import {
  DEFAULT_PLAN,
  PLANS,
  planForVolume,
  pricePerThousand
} from '../../../../../src/helpers/pro-plans'
import { MICROLINK_FIELD_ROWS } from '../../../../../src/components/pages/link-preview/alternative'
import * as embedly from '../../../../../src/components/pages/embedly/shared'
import * as iframely from '../../../../../src/components/pages/iframely/shared'
import * as renderkit from '../../../../../src/components/pages/renderkit/shared'
import * as linkpreview from '../../../../../src/components/pages/linkpreview/shared'
import * as opengraph from '../../../../../src/components/pages/opengraph/shared'

vi.mock('helpers/template', () => ({ template: value => value }))

const PAGES = [
  ['renderkit', renderkit],
  ['linkpreview', linkpreview],
  ['opengraph', opengraph]
]

const competitorValue = (page, slug, feature) =>
  page.COMPARISON.rows.find(row => row.feature === feature)?.[slug]

const honestyText = page =>
  page.HONESTY.items.map(({ description }) => description).join(' ')

const faqText = page => page.FAQ_ITEMS.map(({ text }) => text).join(' ')

describe('link preview alternative pages', () => {
  test.each([
    ['renderkit', renderkit, 'Pro'],
    ['opengraph', opengraph, 'Plus'],
    ['linkpreview', linkpreview, 'Hobby'],
    ['embedly', embedly, 'Plus'],
    ['iframely', iframely, 'Pro']
  ])('%s is compared with the plan that covers its volume', (_, page, name) => {
    const { caption, microlink } = page.PRICE_COMPARISON
    expect(microlink.plan.name).toBe(name)
    expect(caption).toContain(`Microlink\u00a0${name}`)
    expect(caption).toContain(`$${microlink.plan.monthlyPrice.USD}`)
    expect(caption).toContain(microlink.plan.reqsPerMonth)
  })

  test('RenderKit figures come from its credit prices', () => {
    expect(renderkit.HOBBY_PER_1000).toBe('1.80')
    expect(renderkit.HOBBY_SCREENSHOT_PER_1000).toBe('3.60')
    expect(renderkit.GROWTH_PER_1000).toBe('1.16')
    expect(renderkit.GROWTH_SCREENSHOT_PER_1000).toBe('2.32')
    expect(renderkit.BUSINESS_PER_1000).toBe('0.53')
    expect(renderkit.BUSINESS_SCREENSHOT_PER_1000).toBe('1.05')
  })

  test('RenderKit prices a one-call image card like a metadata preview', () => {
    expect(renderkit.FULL_PREVIEW_CREDITS).toBe(2)
    expect(renderkit.SCREENSHOT_CREDITS).toBe(1)
    expect(faqText(renderkit)).toContain(
      `meta_og returns the image with the title and og:* tags for ${renderkit.SCREENSHOT_CREDITS} credit`
    )
    expect(honestyText(renderkit)).toContain('an image card costs the same')
  })

  test('RenderKit names the runtime edge-proxy actually ships for', () => {
    expect(faqText(renderkit)).toContain('deploys as a Vercel Edge Function')
    expect(faqText(renderkit)).not.toMatch(/Cloudflare Workers/)
  })

  test('OpenGraph.io oEmbed starts at its v3.0 base credit', () => {
    expect(opengraph.CREDITS.oembed).toBe(1)
    expect(
      competitorValue(
        opengraph,
        'opengraph',
        MICROLINK_FIELD_ROWS.oembed.feature
      )
    ).toBe(`Separate call, from ${opengraph.CREDITS.oembed}\u00a0credit`)
  })

  test('LinkPreview.net screenshots are undocumented, not denied', () => {
    expect(
      competitorValue(
        linkpreview,
        'linkpreview',
        MICROLINK_FIELD_ROWS.screenshot.feature
      )
    ).toBe('Not\u00a0documented')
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
      `$${pricePerThousand(renderkit.PLAN, 'USD')} per 1,000`
    )
    expect(opengraph.HERO.caption).toContain(
      `$${pricePerThousand(opengraph.PLAN, 'USD')} per 1,000`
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
})

const microlinkCost = volume => planForVolume(volume).monthlyPrice.USD

describe('pricing copy credits each volume to its own price', () => {
  test('the OpenGraph.io note prices the Microlink volume on both sides', () => {
    const { note } = opengraph.PRICE_COMPARISON
    expect(note).toContain(
      'At 10,000 a month, those previews cost $75 on Developer with overage, against $59 on Microlink\u00a0Plus'
    )
    expect(faqText(opengraph)).toContain(
      '30,000 cost $275 against $399 on\u00a0Growth'
    )
  })

  test('OpenGraph.io costs less for JavaScript previews past Hobby and up to its credits', () => {
    const cost = volume =>
      opengraph.developerCost(volume, opengraph.CREDITS.javascript)
    expect(cost(2000)).toBeGreaterThan(microlinkCost(2000))
    expect(cost(2001)).toBeLessThan(microlinkCost(2001))
    expect(cost(5000)).toBeLessThan(microlinkCost(5000))
    expect(honestyText(opengraph)).toContain(
      'Between 2,000 and 5,000 JavaScript\u2011rendered previews'
    )
  })

  test('RenderKit costs less for every volume its plans cover', () => {
    const plans = [renderkit.HOBBY, renderkit.GROWTH, renderkit.BUSINESS]
    for (const { price, credits } of plans) {
      expect(price).toBeLessThan(microlinkCost(credits))
      expect(price).toBeLessThan(
        microlinkCost(credits / renderkit.FULL_PREVIEW_CREDITS)
      )
    }
    expect(faqText(renderkit)).toContain('RenderKit is the cheaper of the two')
  })

  test('LinkPreview.net is matched by the plan that covers its ceiling', () => {
    expect(linkpreview.CEILING_PLAN.name).toBe('Scale')
    expect(linkpreview.PRICE_COMPARISON.note).toContain('takes Scale at $749')
    expect(faqText(linkpreview)).toContain(
      'Above 2,000 requests a month at a steady pace, yes.'
    )
  })

  test('Iframely is named as the lower bill for its own volume', () => {
    const { competitor, microlink, note } = iframely.PRICE_COMPARISON
    expect(competitor.price).toBeLessThan(microlink.plan.monthlyPrice.USD)
    expect(note).toContain('Iframely Business costs less')
    expect(faqText(iframely)).toContain('so at that volume Iframely costs less')
    expect(honestyText(iframely)).toContain('Iframely is the lower\u00a0bill')
  })

  test('Embedly bills its plan price for any volume inside its quota', () => {
    const { competitor } = embedly.PRICE_COMPARISON

    expect(embedly.embedlyCost(0)).toBe(competitor.price)
    expect(embedly.embedlyCost(competitor.quota)).toBe(competitor.price)
  })

  test('Embedly costs about twice as much at its quota and less in the range it names', () => {
    const { embedlyCost, EMBEDLY_CHEAPER_FROM, EMBEDLY_CHEAPER_TO } = embedly
    const quota = embedly.PRICE_COMPARISON.competitor.quota

    expect(microlinkCost(quota) / embedlyCost(quota)).toBeCloseTo(0.5, 1)
    expect(EMBEDLY_CHEAPER_FROM).toBe(25000)
    expect(EMBEDLY_CHEAPER_TO).toBe(670000)
    for (const { reqsPerMonthTotal } of PLANS) {
      const inRange =
        reqsPerMonthTotal > EMBEDLY_CHEAPER_FROM &&
        reqsPerMonthTotal <= EMBEDLY_CHEAPER_TO
      expect(
        embedlyCost(reqsPerMonthTotal) < microlinkCost(reqsPerMonthTotal)
      ).toBe(inRange)
    }
    expect(embedlyCost(EMBEDLY_CHEAPER_FROM + 1)).toBeLessThan(
      microlinkCost(EMBEDLY_CHEAPER_FROM + 1)
    )
    expect(embedlyCost(EMBEDLY_CHEAPER_TO)).toBeLessThan(
      microlinkCost(EMBEDLY_CHEAPER_TO)
    )
    expect(embedlyCost(EMBEDLY_CHEAPER_TO + 1)).toBeGreaterThan(
      microlinkCost(EMBEDLY_CHEAPER_TO + 1)
    )
    expect(honestyText(embedly)).toContain(
      'between 25,000 and 670,000 URLs a month. 100,000 Embed URLs a month cost $204.50 on Embedly and $399'
    )
  })

  test('the LinkPreview.net caption meters Enterprise by the minute', () => {
    const { caption } = linkpreview.HERO
    expect(caption).toContain(`${linkpreview.ENTERPRISE.name} by the minute`)
    expect(caption).not.toContain('every plan by the hour')
  })
})
