import { TOP_PLAN, UPTIME_SLA, PAID_CONCURRENCY_SPAN } from 'helpers/pro-plans'
import {
  FREE_PLAN_CONCURRENT_REQUESTS,
  FREE_PLAN_REQUESTS_PER_DAY
} from 'helpers/free-tier'
import {
  FREE_PLAN_REQUEST_TIMEOUT_SECONDS,
  FREE_PLAN_FUNCTION_TIMEOUT_SECONDS,
  FREE_PLAN_MAX_TTL_DAYS,
  MAX_PLAN_REQUEST_TIMEOUT_SECONDS,
  MAX_PLAN_FUNCTION_TIMEOUT_SECONDS,
  MAX_PLAN_TTL_DAYS,
  PAID_REQUEST_TIMEOUT_SPAN,
  PAID_FUNCTION_TIMEOUT_SPAN
} from 'helpers/plan-timeouts'

const PAID_SLA = `${UPTIME_SLA}%`

export const PLAN_NAMES = ['Free', 'Paid', 'Business', 'Enterprise']

export const comparisonRows = entryPlan => [
  {
    label: 'Daily quota',
    values: [
      `${FREE_PLAN_REQUESTS_PER_DAY} req/day`,
      'Unlimited',
      'Unlimited',
      'Unlimited'
    ]
  },
  {
    label: 'Monthly quota',
    values: [
      'Daily only',
      `${entryPlan.reqsPerMonthPretty}\u00a0–\u00a0${TOP_PLAN.reqsPerMonthPretty} req/month`,
      'Aligned to your usage',
      'Custom'
    ]
  },
  { label: 'Custom cache key', values: [true, true, true, true] },
  { label: 'Configurable TTL', values: [true, true, true, true] },
  { label: 'Custom HTTP headers', values: [true, true, true, true] },
  { label: 'Automatic proxy resolution', values: [true, true, true, true] },
  { label: 'Adblock & cookie banners', values: [true, true, true, true] },
  {
    label: 'Global CDN edge cache',
    values: ['Shared', 'Shared', 'Shared', 'Dedicated']
  },
  {
    label: 'Concurrency',
    values: [
      String(FREE_PLAN_CONCURRENT_REQUESTS),
      PAID_CONCURRENCY_SPAN,
      `Up to ${TOP_PLAN.concurrency}`,
      'Custom'
    ]
  },
  {
    label: 'Request timeout',
    values: [
      `${FREE_PLAN_REQUEST_TIMEOUT_SECONDS} seconds`,
      `${PAID_REQUEST_TIMEOUT_SPAN} seconds`,
      `Up to ${MAX_PLAN_REQUEST_TIMEOUT_SECONDS} seconds`,
      'Custom'
    ]
  },
  {
    label: 'Function timeout',
    values: [
      `${FREE_PLAN_FUNCTION_TIMEOUT_SECONDS} seconds`,
      `${PAID_FUNCTION_TIMEOUT_SPAN} seconds`,
      `Up to ${MAX_PLAN_FUNCTION_TIMEOUT_SECONDS} seconds`,
      'Custom'
    ]
  },
  {
    label: 'Maximum cache TTL',
    values: [
      `${FREE_PLAN_MAX_TTL_DAYS} days`,
      `${entryPlan.maxTtlDays} to ${MAX_PLAN_TTL_DAYS} days`,
      `Up to ${MAX_PLAN_TTL_DAYS} days`,
      'Custom'
    ]
  },
  { label: 'SLA', values: ['Best effort', PAID_SLA, PAID_SLA, PAID_SLA] },
  { label: 'Dedicated endpoint', values: [false, false, false, true] },
  {
    label: 'Payment method',
    values: ['No card needed', 'Card', 'Card or invoice', 'Card or invoice']
  },
  { label: 'PO number on invoice', values: [false, false, true, true] },
  {
    label: 'Payment terms',
    values: [false, 'Monthly, by card', 'Net 30', 'Net 30']
  },
  { label: 'Signed NDA, DPA & MSA', values: [false, false, true, true] },
  { label: 'Vendor assessments', values: [false, false, true, true] },
  {
    label: 'Named contacts',
    values: [false, false, 'Commercial & technical', 'Commercial & technical']
  },
  {
    label: 'Support',
    values: [
      'Community',
      'Priority email',
      'Email, no ticket queue',
      'Dedicated Slack channel'
    ]
  },
  {
    label: 'First response',
    values: ['Community', 'Best effort', '1 business day', '12 hours']
  }
]
