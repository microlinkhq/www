import { describe, expect, test } from 'vitest'

import {
  CACHE_TTL_MAX,
  CACHE_TTL_RANGE,
  LONGER_TIMEOUT_PLAN,
  PAID_FUNCTION_TIMEOUT_SPAN,
  PAID_PLAN_FUNCTION_TIMEOUTS,
  PAID_PLAN_REQUEST_TIMEOUTS,
  PAID_REQUEST_TIMEOUT_SPAN,
  paidPlanRequestTimeoutsAt
} from '../../../src/helpers/plan-timeouts'
import { INDIA_PLAN, PLANS } from '../../../src/helpers/pro-plans'

const limitsOf = plan => [
  plan.name,
  plan.timeout,
  plan.functionTimeout,
  plan.maxTtlDays
]

describe('plan limits', () => {
  test('every plan carries its request, function and cache limit', () => {
    expect([INDIA_PLAN, ...PLANS].map(limitsOf)).toEqual([
      ['Starter', 30, 30, 7],
      ['Hobby', 30, 30, 7],
      ['Plus', 30, 30, 7],
      ['Pro', 60, 60, 7],
      ['Growth', 90, 90, 14],
      ['Scale', 90, 90, 14]
    ])
  })

  test('the copy phrases follow the plan table', () => {
    expect(PAID_REQUEST_TIMEOUT_SPAN).toBe('30 to 90')
    expect(PAID_FUNCTION_TIMEOUT_SPAN).toBe('30 to 90')
    expect(PAID_PLAN_REQUEST_TIMEOUTS).toBe(
      '30 seconds on Hobby and Plus, 60 seconds on Pro and 90 seconds on Growth and Scale'
    )
    expect(PAID_PLAN_FUNCTION_TIMEOUTS).toBe(PAID_PLAN_REQUEST_TIMEOUTS)
    expect(paidPlanRequestTimeoutsAt(0.8)).toBe(
      '24 seconds on Hobby and Plus, 48 seconds on Pro and 72 seconds on Growth and Scale'
    )
    expect(CACHE_TTL_MAX).toBe('7 days (14 on Growth and Scale)')
    expect(CACHE_TTL_RANGE).toBe('1 minute to 7 days (14 on Growth and Scale)')
  })

  test('the first plan with more time than the free one is Pro', () => {
    expect(LONGER_TIMEOUT_PLAN.name).toBe('Pro')
  })
})
