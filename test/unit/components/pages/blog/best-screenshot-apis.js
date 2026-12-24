import { describe, expect, test } from 'vitest'
import {
  APIS_TESTED,
  COMPARED_PLAN_NAMES,
  COMPETITOR_PRICE_RANGE,
  MEDIAN_RUNNER_UP,
  MICROLINK_WINS,
  OTHER_WINNERS,
  PRICES_CHECKED,
  PRICE_ROWS,
  SPEED_ROWS,
  median,
  otherWinnersText
} from '../../../../../src/components/pages/blog/best-screenshot-apis'

describe('best screenshot APIs post', () => {
  test('median picks the middle value, or the mean of the two middle values', () => {
    expect(median([10, 30, 20])).toBe(20)
    expect(median([10, 40, 20, 30])).toBe(25)
  })

  test('orders the speed table by average and keeps the median per URL', () => {
    expect(SPEED_ROWS.map(({ key }) => key)).toEqual([
      'microlink',
      'screenshotapi',
      'screenshotmachine',
      'urlbox',
      'screenshotone',
      'apiflash'
    ])
    expect(SPEED_ROWS[0].median).toBe(3435.08)
    expect(APIS_TESTED).toBe(6)
  })

  test('backs the prose: Microlink has the lowest median, ApiFlash the lowest monthly price', () => {
    const medians = SPEED_ROWS.map(({ median }) => median)
    expect(SPEED_ROWS[0].key).toBe('microlink')
    expect(SPEED_ROWS[0].median).toBe(Math.min(...medians))
    const cheapest = PRICE_ROWS.filter(({ plan }) => !plan.currency).sort(
      (a, b) => a.plan.price - b.plan.price
    )[0]
    expect(cheapest.key).toBe('apiflash')
  })

  test('names the median runner-up, which differs from the average one', () => {
    expect(MEDIAN_RUNNER_UP).toBe('Screenshot\u00a0Machine')
  })

  test('names every url one other api won', () => {
    expect(
      otherWinnersText(
        [
          { host: 'vercel.com', name: 'ScreenshotAPI' },
          { host: 'stripe.com', name: 'ScreenshotAPI' },
          { host: 'example.com', name: 'Microlink' }
        ],
        'Microlink'
      )
    ).toBe('ScreenshotAPI on vercel.com and stripe.com')
  })

  test('counts per-URL wins and names every other winner', () => {
    expect(MICROLINK_WINS).toBe(4)
    expect(OTHER_WINNERS).toBe(
      'ScreenshotAPI on vercel.com, Screenshot\u00a0Machine on stripe.com, and ApiFlash on news.ycombinator.com'
    )
  })

  test('sorts dollar plans by price per 1,000 and keeps euros last', () => {
    expect(
      PRICE_ROWS.map(({ key, perThousand }) => [key, perThousand])
    ).toEqual([
      ['microlink-growth', '$1.33'],
      ['screenshotapi', '$1.73'],
      ['apiflash', '$3.50'],
      ['microlink-pro', '$3.96'],
      ['microlink-plus', '$5.90'],
      ['screenshotone', '$7.90'],
      ['urlbox', '$9.80'],
      ['screenshotmachine', '€2.95']
    ])
  })

  test('backs the prose: ApiFlash is cheaper at 10,000 and ScreenshotAPI at 40,000', () => {
    const planOf = key => PRICE_ROWS.find(row => row.key === key).plan
    expect(planOf('apiflash').quota).toBe(10000)
    expect(planOf('apiflash').price).toBeLessThan(
      planOf('microlink-plus').price
    )
    expect(planOf('screenshotapi').quota).toBe(40000)
    expect(planOf('screenshotapi').price).toBeLessThan(
      planOf('microlink-growth').price
    )
  })

  test('states the compared price range and the check date', () => {
    expect(COMPETITOR_PRICE_RANGE).toEqual({
      min: '$35',
      max: '$79',
      microlink: '$59'
    })
    expect(COMPARED_PLAN_NAMES).toBe('Plus, Pro, and Growth')
    expect(PRICES_CHECKED).toBe('November 2026')
  })
})
