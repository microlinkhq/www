import { describe, expect, test } from 'vitest'

import {
  DEFAULT_PLAN,
  INDIA_PLAN,
  PLANS,
  entryPlanFor
} from '../../../src/helpers/pro-plans'

describe('India plan', () => {
  test('is a fixed 1,000 requests a month for 4 in either currency', () => {
    expect(INDIA_PLAN).toMatchObject({
      id: 'india-1k',
      reqsPerMonth: '1,000',
      reqsPerMonthTotal: 1000,
      monthlyPrice: { USD: 4, EUR: 4 }
    })
  })

  test('is not in the plan list every visitor sees', () => {
    expect(PLANS).not.toContain(INDIA_PLAN)
    expect(PLANS.map(plan => plan.id)).not.toContain('india-1k')
  })
})

describe('entryPlanFor', () => {
  test('India enters on the India plan', () => {
    expect(entryPlanFor('IN')).toBe(INDIA_PLAN)
  })

  test.each([undefined, 'US', 'ES', ''])(
    'region %j enters on the cheapest listed plan',
    region => {
      const entry = entryPlanFor(region)
      expect(entry).toBe(DEFAULT_PLAN)
      expect(entry.monthlyPrice.USD).toBe(
        Math.min(...PLANS.map(plan => plan.monthlyPrice.USD))
      )
    }
  )
})
