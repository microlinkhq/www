import { describe, expect, test } from 'vitest'

import { COMPARISON as EMBEDLY } from '../../../../../src/components/pages/embedly/shared'
import { COMPARISON as IFRAMELY } from '../../../../../src/components/pages/iframely/shared'
import { COMPARISON as SERPAPI } from '../../../../../src/components/pages/serpapi/shared'
import { FREE_PLAN_REQUESTS_PER_DAY } from '../../../../../src/helpers/free-tier'
import { DEFAULT_PLAN, TOP_PLAN } from '../../../../../src/helpers/pro-plans'

const rowsOf = node =>
  Array.isArray(node)
    ? node.flatMap(rowsOf)
    : node && typeof node === 'object'
      ? typeof node.feature === 'string'
        ? [node]
        : Object.values(node).flatMap(rowsOf)
      : []

const row = (comparison, feature) =>
  rowsOf(comparison).find(item => item.feature === feature)

describe('alternative pages state the current plan limits', () => {
  test.each([
    ['embedly', EMBEDLY],
    ['iframely', IFRAMELY]
  ])('%s rate limit row names the requests at a time', (_, comparison) => {
    const { microlink, note } = row(comparison, 'Rate\u00a0limit')
    const range = `${DEFAULT_PLAN.concurrency} to ${TOP_PLAN.concurrency}`
    expect(microlink).toContain(range)
    expect(note).toContain(`${DEFAULT_PLAN.concurrency} requests at a time`)
  })

  test('serpapi free tier row matches the free daily quota', () => {
    const { microlink } = row(SERPAPI, 'Free tier for search')
    expect(microlink).toBe(`${FREE_PLAN_REQUESTS_PER_DAY} / day`)
  })
})
