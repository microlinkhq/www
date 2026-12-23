import { formatNumber } from './format-number'
import { INDIA_REGION } from './region'

const BASE_PLAN_PRICE = { EUR: 24, USD: 30 }

const MONTH_DAYS = 28

export const UPTIME_SLA = '99.9'

const calculateMonthlyPrice = reqsPerDay => ({
  EUR: Math.round((reqsPerDay / 1000) * BASE_PLAN_PRICE.EUR),
  USD: Math.round((reqsPerDay / 1000) * BASE_PLAN_PRICE.USD)
})

const createPlanFromMonthly = reqsPerMonthTotal => ({
  reqsPerMonth: formatNumber(reqsPerMonthTotal),
  reqsPerMonthTotal,
  reqsPerMonthPretty: `${formatNumber(Math.round(reqsPerMonthTotal / 1000))}K`,
  monthlyPrice: calculateMonthlyPrice(reqsPerMonthTotal / MONTH_DAYS)
})

const createPlanFromDaily = reqsPerDay =>
  createPlanFromMonthly(reqsPerDay * MONTH_DAYS)

const proPlan = (id, plan) => ({ id, name: 'Pro', ...plan })

export const PLANS = [
  proPlan('pro-1_625k-v4', createPlanFromMonthly(46000)),
  proPlan('pro-3k-v4', createPlanFromDaily(3000)),
  proPlan('pro-5k-v4', createPlanFromDaily(5000)),
  proPlan('pro-10k-v4', createPlanFromDaily(10000)),
  proPlan('pro-15k-v4', createPlanFromDaily(15000))
]

export const DEFAULT_PLAN = PLANS[0]

export const INDIA_PLAN = {
  id: 'india-1k',
  name: 'Starter',
  reqsPerMonth: '1,000',
  reqsPerMonthTotal: 1000,
  reqsPerMonthPretty: '1K',
  monthlyPrice: { USD: 4, EUR: 4 }
}

export const entryPlanFor = region =>
  region === INDIA_REGION ? INDIA_PLAN : DEFAULT_PLAN

const THOUSAND = 1000

export const perThousand = (price, volume) =>
  ((price / volume) * THOUSAND).toFixed(2)

export const pricePerThousand = (plan, currency) =>
  (plan.monthlyPrice[currency] / (plan.reqsPerMonthTotal / 1000)).toFixed(2)

export const TOP_PLAN = PLANS[PLANS.length - 1]

export const STARTING_PRICE_EUR = `€${DEFAULT_PLAN.monthlyPrice.EUR}`
export const STARTING_PRICE_USD = `$${DEFAULT_PLAN.monthlyPrice.USD}`
export const TOP_PRICE_USD = `$${TOP_PLAN.monthlyPrice.USD}`
export const RATE_USD = `$${pricePerThousand(DEFAULT_PLAN, 'USD')}`
export const ENTRY_VOLUME = DEFAULT_PLAN.reqsPerMonth
export const TOP_VOLUME = TOP_PLAN.reqsPerMonth
