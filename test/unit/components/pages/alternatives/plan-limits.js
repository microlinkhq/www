import { readdirSync } from 'node:fs'
import { describe, expect, test } from 'vitest'

import { FREE_PLAN_REQUESTS_PER_DAY } from '../../../../../src/helpers/free-tier'
import { DEFAULT_PLAN, TOP_PLAN } from '../../../../../src/helpers/pro-plans'

const PAGES = readdirSync('src/pages/alternative')
  .filter(file => file !== 'index.js')
  .map(file => file.replace('.js', ''))

const rowsOf = node =>
  Array.isArray(node)
    ? node.flatMap(rowsOf)
    : node && typeof node === 'object'
      ? typeof node.feature === 'string'
        ? [node]
        : Object.values(node).flatMap(rowsOf)
      : []

const rows = (
  await Promise.all(
    PAGES.map(async page => {
      const { COMPARISON, COMPARISON_DATA } = await import(
        `../../../../../src/components/pages/${page}/shared.js`
      )
      return rowsOf([COMPARISON, COMPARISON_DATA]).map(row => ({
        page,
        ...row
      }))
    })
  )
).flat()

const CONCURRENCY_ROWS = rows.filter(({ feature }) =>
  /^rate.limit|concurren|in parallel|throughput limit/i.test(feature)
)

const span = `${DEFAULT_PLAN.concurrency} to ${TOP_PLAN.concurrency}`

describe('alternative pages state the current plan limits', () => {
  test('the rate limit and concurrency rows are found', () => {
    expect(CONCURRENCY_ROWS.map(({ page }) => page)).toEqual(
      expect.arrayContaining([
        'embedly',
        'playwright',
        'scraperapi',
        'serpapi',
        'urlbox'
      ])
    )
  })

  test.each(CONCURRENCY_ROWS)(
    '$page names the paid requests at a time',
    ({ microlink }) => {
      expect(microlink).toContain(span)
      expect(microlink).toMatch(/paid\s+plans/)
    }
  )

  test.each(['embedly', 'iframely'])(
    '%s rate limit note gives the per plan range for paid plans',
    page => {
      const { note } = CONCURRENCY_ROWS.find(row => row.page === page)
      expect(note).toMatch(/Paid Microlink plans/)
      expect(note).toContain(`${DEFAULT_PLAN.concurrency} requests at a time`)
    }
  )

  test('serpapi free tier row matches the free daily quota', () => {
    const { microlink } = rows.find(
      ({ page, feature }) =>
        page === 'serpapi' && feature === 'Free tier for search'
    )
    expect(microlink).toBe(`${FREE_PLAN_REQUESTS_PER_DAY} / day`)
  })
})
