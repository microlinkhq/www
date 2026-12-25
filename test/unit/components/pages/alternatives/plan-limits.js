import { readdirSync } from 'node:fs'
import { describe, expect, test } from 'vitest'

import { FREE_PLAN_REQUESTS_PER_DAY } from '../../../../../src/helpers/free-tier'
import { DEFAULT_PLAN, TOP_PLAN } from '../../../../../src/helpers/pro-plans'

const PAGES = readdirSync('src/pages/alternative')
  .filter(file => file !== 'index.js')
  .map(file => file.replace('.js', ''))

const rowsOf = node => {
  if (!node || typeof node !== 'object') return []
  if (typeof node.feature === 'string') return [node]
  return Object.values(node).flatMap(rowsOf)
}

const rows = (
  await Promise.all(
    PAGES.map(async page => {
      const { COMPARISON } = await import(
        `../../../../../src/components/pages/${page}/shared.js`
      )
      return rowsOf(COMPARISON).map(row => ({
        page,
        ...row
      }))
    })
  )
).flat()

const CONCURRENCY_ROWS = rows.filter(({ feature, microlink }) =>
  /rate.limit|concurren|in parallel|throughput limit|on paid\s+plans/i.test(
    `${feature} ${microlink}`
  )
)

const span = `${DEFAULT_PLAN.concurrency} to ${TOP_PLAN.concurrency}`

describe('alternative pages state the current plan limits', () => {
  test('every alternative page exposes its comparison rows', () => {
    expect([...new Set(rows.map(({ page }) => page))]).toEqual(PAGES)
  })

  test('the rate limit and concurrency rows are found', () => {
    expect(CONCURRENCY_ROWS.map(({ page }) => page)).toEqual(
      expect.arrayContaining([
        'embedly',
        'jina-reader',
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

  test('serpapi hourly row scopes only the requests at a time to paid plans', () => {
    const { microlink } = CONCURRENCY_ROWS.find(row => row.page === 'serpapi')
    expect(microlink).toBe(`None; ${span} at a time on paid plans`)
  })

  test('serpapi free tier row matches the free daily quota', () => {
    const { microlink } = rows.find(
      ({ page, feature }) =>
        page === 'serpapi' && feature === 'Free tier for search'
    )
    expect(microlink).toBe(`${FREE_PLAN_REQUESTS_PER_DAY} / day`)
  })
})
