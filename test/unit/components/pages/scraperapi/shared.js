import { describe, expect, test } from 'vitest'

import {
  COMPARISON,
  CREDITS
} from '../../../../../src/components/pages/scraperapi/shared'
import toPlainText from '../../../../../src/components/patterns/Faq/to-plain-text'
import { PLANS, planForVolume } from '../../../../../src/helpers/pro-plans'

const SCRAPERAPI_PLAN_CREDITS = 100000
const SCRAPERAPI_PLAN_PRICE = 49
const FIRST_STEP_MICROLINK_COSTS_LESS = 75

const numberIn = label => Number(label.replace(/,/g, '').match(/[\d.]+/)[0])

const microlinkRows = CREDITS.rows.filter(row => row.credits === '1 request')
const scraperApiRows = CREDITS.rows.filter(row => !microlinkRows.includes(row))
const footnote = toPlainText(CREDITS.footnote)

const planPriceFor = pages => planForVolume(pages).monthlyPrice.USD

describe('scraperapi comparison numbers', () => {
  test('lists the two smallest Microlink plans at their own prices', () => {
    expect(CREDITS.columns).toContain(`Pages for $${SCRAPERAPI_PLAN_PRICE}`)
    expect(microlinkRows.map(({ config, pages }) => [config, pages])).toEqual(
      PLANS.slice(0, 2).map(({ name, reqsPerMonth, monthlyPrice }) => [
        `Microlink ${name}, any of the above`,
        `${reqsPerMonth} pages for $${monthlyPrice.USD}`
      ])
    )
    expect(footnote).toContain(
      `There is no Microlink plan at $${SCRAPERAPI_PLAN_PRICE}`
    )
  })

  test('rounds ScraperAPI pages down from the 100,000-credit hobby plan', () => {
    expect(scraperApiRows.length).toBeGreaterThan(1)
    for (const { credits, pages } of scraperApiRows) {
      expect(numberIn(pages), credits).toBe(
        Math.floor(SCRAPERAPI_PLAN_CREDITS / numberIn(credits))
      )
    }
  })

  test('states which side costs less at each credit step', () => {
    for (const { credits, pages } of scraperApiRows) {
      expect(
        planPriceFor(numberIn(pages)) < SCRAPERAPI_PLAN_PRICE,
        credits
      ).toBe(numberIn(credits) >= FIRST_STEP_MICROLINK_COSTS_LESS)
    }
    expect(footnote).toContain('at 1 to 30 credits each')
    expect(footnote).toContain(
      `At ${FIRST_STEP_MICROLINK_COSTS_LESS} credits it flips`
    )
  })

  test('gives every comparison row a scraperapi value', () => {
    for (const { feature, scraperapi } of COMPARISON.rows) {
      expect(scraperapi, feature).toBeDefined()
      expect(scraperapi, feature).not.toBe('')
    }
  })
})
