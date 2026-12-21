import { formatNumber } from './format-number'
import { INDIA_REGION } from './region'

const BASE_PLAN_PRICE = { EUR: 24, USD: 30 }

const MONTH_DAYS = 28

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

export const PLANS = [
  { id: 'pro-1_625k-v4', ...createPlanFromMonthly(46000) },
  { id: 'pro-3k-v4', ...createPlanFromDaily(3000) },
  { id: 'pro-5k-v4', ...createPlanFromDaily(5000) },
  { id: 'pro-10k-v4', ...createPlanFromDaily(10000) },
  { id: 'pro-15k-v4', ...createPlanFromDaily(15000) }
]

export const DEFAULT_PLAN = PLANS[0]

export const INDIA_PLAN = {
  id: 'india-1k',
  reqsPerMonth: '1,000',
  reqsPerMonthTotal: 1000,
  reqsPerMonthPretty: '1K',
  monthlyPrice: { USD: 4, EUR: 4 }
}

const CHEAPEST_PLAN = PLANS.reduce((cheapest, plan) =>
  plan.monthlyPrice.USD < cheapest.monthlyPrice.USD ? plan : cheapest
)

export const entryPlanFor = region =>
  region === INDIA_REGION ? INDIA_PLAN : CHEAPEST_PLAN

const THOUSAND = 1000

export const perThousand = (price, volume) =>
  ((price / volume) * THOUSAND).toFixed(2)

export const pricePerThousand = (plan, currency) =>
  (plan.monthlyPrice[currency] / (plan.reqsPerMonthTotal / 1000)).toFixed(2)
