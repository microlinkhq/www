import { formatNumber } from './format-number'
import { INDIA_REGION } from './region'

export const UPTIME_SLA = '99.9'

const THOUSAND = 1000

const createPlan = ({
  id,
  name,
  reqsPerMonthTotal,
  price,
  concurrency,
  timeout,
  functionTimeout,
  maxTtlDays
}) => ({
  id,
  name,
  concurrency,
  timeout,
  functionTimeout,
  maxTtlDays,
  reqsPerMonth: formatNumber(reqsPerMonthTotal),
  reqsPerMonthTotal,
  reqsPerMonthPretty: `${formatNumber(reqsPerMonthTotal / THOUSAND)}K`,
  monthlyPrice: { USD: price, EUR: price }
})

export const PLANS = [
  {
    id: 'hobby',
    name: 'Hobby',
    reqsPerMonthTotal: 2000,
    price: 19,
    concurrency: 5,
    timeout: 30,
    functionTimeout: 30,
    maxTtlDays: 7
  },
  {
    id: 'plus',
    name: 'Plus',
    reqsPerMonthTotal: 10000,
    price: 59,
    concurrency: 10,
    timeout: 30,
    functionTimeout: 30,
    maxTtlDays: 7
  },
  {
    id: 'pro',
    name: 'Pro',
    reqsPerMonthTotal: 25000,
    price: 99,
    concurrency: 25,
    timeout: 60,
    functionTimeout: 60,
    maxTtlDays: 7
  },
  {
    id: 'growth',
    name: 'Growth',
    reqsPerMonthTotal: 300000,
    price: 399,
    concurrency: 50,
    timeout: 90,
    functionTimeout: 90,
    maxTtlDays: 14
  },
  {
    id: 'scale',
    name: 'Scale',
    reqsPerMonthTotal: 750000,
    price: 749,
    concurrency: 100,
    timeout: 90,
    functionTimeout: 90,
    maxTtlDays: 14
  }
].map(createPlan)

export const DEFAULT_PLAN = PLANS[0]

export const TOP_PLAN = PLANS[PLANS.length - 1]

export const INDIA_PLAN = createPlan({
  id: 'india-1k',
  name: 'Starter',
  reqsPerMonthTotal: 1000,
  price: 4,
  concurrency: 5,
  timeout: 30,
  functionTimeout: 30,
  maxTtlDays: 7
})

export const ENTRY_CONCURRENCY = DEFAULT_PLAN.concurrency
export const PAID_CONCURRENCY_SPAN = `${DEFAULT_PLAN.concurrency} to ${TOP_PLAN.concurrency}`
export const PAID_CONCURRENCY_RANGE = `${DEFAULT_PLAN.concurrency} to ${TOP_PLAN.concurrency}`

export const PAID_CONCURRENCY = `from ${DEFAULT_PLAN.concurrency} requests at a time on ${DEFAULT_PLAN.name} to ${TOP_PLAN.concurrency} on ${TOP_PLAN.name}`

export const entryPlanFor = region =>
  region === INDIA_REGION ? INDIA_PLAN : DEFAULT_PLAN

export const planForVolume = volume =>
  PLANS.find(plan => plan.reqsPerMonthTotal >= volume) ?? TOP_PLAN

export const perThousand = (price, volume) =>
  ((price / volume) * THOUSAND).toFixed(2)

export const pricePerThousand = (plan, currency) =>
  perThousand(plan.monthlyPrice[currency], plan.reqsPerMonthTotal)

export const STARTING_PRICE_EUR = `€${DEFAULT_PLAN.monthlyPrice.EUR}`
export const STARTING_PRICE_USD = `$${DEFAULT_PLAN.monthlyPrice.USD}`
export const TOP_PRICE_USD = `$${TOP_PLAN.monthlyPrice.USD}`
export const ENTRY_RATE_USD = `$${pricePerThousand(DEFAULT_PLAN, 'USD')}`
export const LOWEST_RATE_USD = `$${pricePerThousand(TOP_PLAN, 'USD')}`
export const ENTRY_VOLUME = DEFAULT_PLAN.reqsPerMonth
export const TOP_VOLUME = TOP_PLAN.reqsPerMonth
