import { DEFAULT_PLAN, PLANS, TOP_PLAN } from './pro-plans'

export const FREE_PLAN_REQUEST_TIMEOUT_SECONDS = 30

export const FREE_PLAN_FUNCTION_TIMEOUT_SECONDS = 10

export const FREE_PLAN_MAX_TTL_DAYS = 7

export const ENTRY_PLAN_FUNCTION_TIMEOUT_SECONDS = DEFAULT_PLAN.functionTimeout

export const MAX_PLAN_REQUEST_TIMEOUT_SECONDS = TOP_PLAN.timeout

export const MAX_PLAN_FUNCTION_TIMEOUT_SECONDS = TOP_PLAN.functionTimeout

export const MAX_PLAN_TTL_DAYS = TOP_PLAN.maxTtlDays

export const LONGER_TIMEOUT_PLAN = PLANS.find(
  plan => plan.timeout > FREE_PLAN_REQUEST_TIMEOUT_SECONDS
)

export const PAID_REQUEST_TIMEOUT_SPAN = `${DEFAULT_PLAN.timeout} to ${TOP_PLAN.timeout}`

export const PAID_FUNCTION_TIMEOUT_SPAN = `${DEFAULT_PLAN.functionTimeout} to ${TOP_PLAN.functionTimeout}`

const LIST_FORMAT = new Intl.ListFormat('en-GB', { type: 'conjunction' })

const planNamesBy = field =>
  [...new Set(PLANS.map(plan => plan[field]))].map(value => ({
    value,
    names: LIST_FORMAT.format(
      PLANS.filter(plan => plan[field] === value).map(plan => plan.name)
    )
  }))

const secondsByPlan = (field, share = 1) =>
  LIST_FORMAT.format(
    planNamesBy(field).map(
      ({ value, names }) => `${value * share} seconds on ${names}`
    )
  )

export const PAID_PLAN_REQUEST_TIMEOUTS = secondsByPlan('timeout')

export const paidPlanRequestTimeoutsAt = share =>
  secondsByPlan('timeout', share)

export const PAID_PLAN_FUNCTION_TIMEOUTS = secondsByPlan('functionTimeout')

const LONGEST_TTL_PLAN_NAMES = planNamesBy('maxTtlDays').at(-1).names

export const CACHE_TTL_MAX = `${DEFAULT_PLAN.maxTtlDays} days (${MAX_PLAN_TTL_DAYS} on ${LONGEST_TTL_PLAN_NAMES})`

export const CACHE_TTL_RANGE = `1 minute to ${CACHE_TTL_MAX}`

export const DETACHED_REQUEST_TIMEOUT_MINUTES = 5

export const DETACHED_RETRY_AFTER_SECONDS = 5

export const DETACHED_RESULT_HOURS = 24

export const DEFAULT_TTL_HOURS = 24

export const LONGEST_KEPT_CRAWL = '30 days and 1 hour'

export const DETACHED_PENDING_EDGE_MINUTES = 5
