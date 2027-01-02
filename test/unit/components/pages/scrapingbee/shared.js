import { describe, expect, test } from 'vitest'

import {
  BILLING,
  COMPARISON,
  FAQ_ITEMS,
  HERO,
  HONESTY
} from '../../../../../src/components/pages/scrapingbee/shared'
import toPlainText from '../../../../../src/components/patterns/Faq/to-plain-text'
import {
  DEFAULT_PLAN,
  planForVolume
} from '../../../../../src/helpers/pro-plans'
import { collapse, faqText } from '../../../../utils/faq-text'

const ENTRY_PLAN_NAME = 'Hobby'
const ENTRY_PLAN_PRICE = 19
const ENTRY_PLAN_CREDITS = 100000

const numberIn = label => Number(label.replace(/,/g, '').match(/\d+/)[0])

const row = feature => COMPARISON.rows.find(item => item.feature === feature)

const answer = question =>
  collapse(faqText(FAQ_ITEMS.find(item => item.question === question)))

const strength = title =>
  HONESTY.items.find(item => item.title === title).description

const footnote = collapse(toPlainText(BILLING.footnote))

const scrapingBeeRows = BILLING.rows.filter(
  ({ credits }) => credits !== '1 request'
)

describe('scrapingbee comparison facts', () => {
  test('prices each option against the Hobby plan credits', () => {
    expect(BILLING.columns).toContain('What 100,000 buys')
    expect(
      scrapingBeeRows.map(({ credits, pages }) => [credits, pages])
    ).toEqual([
      ['1 credit', '100,000 pages'],
      ['5 credits', '20,000 pages'],
      ['10 credits', '10,000 pages'],
      ['25 credits', '4,000 pages'],
      ['75 credits', '1,333 pages']
    ])
    for (const { credits, pages } of scrapingBeeRows) {
      expect(numberIn(pages)).toBe(
        Math.floor(ENTRY_PLAN_CREDITS / numberIn(credits))
      )
    }
  })

  test('names the same entry plan in the hero, caption and footnote', () => {
    expect(HERO.description).toContain(
      '100,000 credits buys 100,000 pages or 1,333'
    )
    expect(BILLING.caption).toContain(
      `the entry ${ENTRY_PLAN_NAME} plan is worth anywhere from 100,000 pages to 1,333`
    )
    expect(footnote).toContain(
      `the 100,000-credit ${ENTRY_PLAN_NAME} plan are ScrapingBee's own`
    )
  })

  test('says what covering the same volume costs on Microlink', () => {
    const { name, monthlyPrice } = planForVolume(ENTRY_PLAN_CREDITS)
    expect(monthlyPrice.USD).toBeGreaterThan(ENTRY_PLAN_PRICE)
    expect(footnote).toContain(
      `takes the ${name} plan at $${monthlyPrice.USD} a month, against $${ENTRY_PLAN_PRICE} for ScrapingBee ${ENTRY_PLAN_NAME}.`
    )
  })

  test('only claims more pages at the entry price against stealth', () => {
    const pagesFor = config =>
      numberIn(BILLING.rows.find(item => item.config === config).pages)

    expect(pagesFor('Premium proxy, rendered')).toBeGreaterThan(
      DEFAULT_PLAN.reqsPerMonthTotal
    )
    expect(pagesFor('Stealth proxy')).toBeLessThan(
      DEFAULT_PLAN.reqsPerMonthTotal
    )
    expect(answer('How do credits compare to requests?')).toContain(
      'Microlink buys more pages at that price only against the stealth proxy, where ScrapingBee gets 1,333.'
    )
  })

  test('states concurrency by the current ScrapingBee plans', () => {
    const range = '25 parallel requests on Hobby'
    expect(strength('More concurrency')).toContain(range)
    expect(strength('More concurrency')).toContain('up to 900 on Enterprise')
    expect(answer('Is there a concurrency limit to plan around?')).toContain(
      `${range} to 400 on Business+, and up to 900 on Enterprise plans`
    )
  })

  test('gives ScrapingBee geotargeting and dedicated APIs on every plan', () => {
    expect(row('Pick the exit country').scrapingbee).toBe('All plans')
    expect(row('Dedicated retail scrapers').note).toContain('on every plan')
    expect(
      answer('Does Microlink support geotargeting like country_code?')
    ).toContain('ScrapingBee includes country_code on every plan.')
  })

  test('prices AI extraction on top of the request', () => {
    expect(row('Billing unit').note).toContain('AI extraction adds 5.')
    expect(strength('Extraction described in prose')).toContain(
      'for 5 extra credits'
    )
  })

  test('describes the trial and the Enterprise volumes', () => {
    expect(row('Free tier').scrapingbee).toBe('1,000 once')
    expect(row('Free tier').note).toContain('valid for 14 days')
    expect(strength('Very high scraping volume')).toContain(
      '14, 24, 41, 69 & 120 million credits a month'
    )
  })
})
