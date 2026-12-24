import { expect, test, vi } from 'vitest'

import { PLANS, TOP_PLAN } from '../../../../../src/helpers/pro-plans'

vi.mock('helpers/template', () => ({ template: value => value }))

const PAGES = import.meta.glob(
  '../../../../../src/components/pages/*/shared.js'
)

const comparisons = async () => {
  const pages = await Promise.all(
    Object.entries(PAGES).map(async ([path, load]) => [
      path.split('/').at(-2),
      (await load()).PRICE_COMPARISON
    ])
  )
  return pages.filter(([, comparison]) => comparison?.competitor.quota)
}

test('every comparison sized in requests names a plan that covers the competitor quota', async () => {
  const counted = (await comparisons()).filter(
    ([, { competitor }]) => competitor.unit !== 'credits'
  )

  expect(counted.length).toBeGreaterThan(0)
  expect(
    counted.filter(
      ([, { microlink, competitor }]) =>
        !PLANS.includes(microlink.plan) ||
        (microlink.plan !== TOP_PLAN &&
          microlink.plan.reqsPerMonthTotal < competitor.quota)
    )
  ).toEqual([])
})
