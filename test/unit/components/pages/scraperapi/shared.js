import { describe, expect, test } from 'vitest'

import {
  COMPARISON,
  CREDITS
} from '../../../../../src/components/pages/scraperapi/shared'
import toPlainText from '../../../../../src/components/patterns/Faq/to-plain-text'
import {
  DEFAULT_PLAN,
  pricePerThousand
} from '../../../../../src/helpers/pro-plans'

const HOBBY_PLAN_CREDITS = 100000
const CROSSOVER_CREDITS = 2.17
const FIRST_STEP_MICROLINK_WINS = 5

const numberIn = label => Number(label.replace(/,/g, '').match(/[\d.]+/)[0])

const microlinkRow = CREDITS.rows.find(row => row.credits === '1 request')
const scraperApiRows = CREDITS.rows.filter(row => row !== microlinkRow)
const footnote = toPlainText(CREDITS.footnote)

describe('scraperapi comparison numbers', () => {
  test('prices the $49 column from the first Pro plan', () => {
    const { reqsPerMonth, reqsPerMonthTotal, monthlyPrice } = DEFAULT_PLAN
    const rate = pricePerThousand(DEFAULT_PLAN, 'USD')
    expect(numberIn(microlinkRow.pages)).toBe(reqsPerMonthTotal)
    expect(CREDITS.columns).toContain(`Pages for $${monthlyPrice.USD}`)
    expect(footnote).toContain(`the $${monthlyPrice.USD} Pro plan on pricing`)
    expect(footnote).toContain(`${reqsPerMonth} requests, $${rate} per 1,000`)
  })

  test('rounds ScraperAPI pages down from the 100,000-credit hobby plan', () => {
    expect(scraperApiRows.length).toBeGreaterThan(1)
    for (const { credits, pages } of scraperApiRows) {
      expect(numberIn(pages), credits).toBe(
        Math.floor(HOBBY_PLAN_CREDITS / numberIn(credits))
      )
    }
  })

  test('states the crossover only where the arithmetic holds', () => {
    const microlinkPages = numberIn(microlinkRow.pages)
    expect(HOBBY_PLAN_CREDITS / CROSSOVER_CREDITS).toBeGreaterThan(
      microlinkPages
    )
    for (const { credits, pages } of scraperApiRows) {
      expect(microlinkPages > numberIn(pages), credits).toBe(
        numberIn(credits) >= FIRST_STEP_MICROLINK_WINS
      )
    }
    expect(footnote).toContain(
      `stays under ${CROSSOVER_CREDITS} credits it buys more pages`
    )
    expect(footnote).toContain(
      `At ${FIRST_STEP_MICROLINK_WINS} credits, and at every published step above that, Microlink buys more`
    )
  })

  test('gives every comparison row a scraperapi value', () => {
    for (const { feature, scraperapi } of COMPARISON.rows) {
      expect(scraperapi, feature).toBeDefined()
      expect(scraperapi, feature).not.toBe('')
    }
  })
})
