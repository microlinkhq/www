import React from 'react'

import {
  APIFY_BILLING,
  FIRECRAWL_BILLING,
  MICROLINK_BILLING,
  PRICES_CHECKED,
  ProviderBillingTable
} from 'components/pages/blog/provider-billing'
import { LLM_FORMAT_CREDITS } from 'components/pages/firecrawl/shared'
import { planForVolume, pricePerThousand } from 'helpers/pro-plans'

export { PRICES_CHECKED }

const PAGES_PER_MONTH = 10000
const PAGES_PLAN = planForVolume(PAGES_PER_MONTH)

export const MICROLINK_RATE = {
  plan: PAGES_PLAN.name,
  requests: PAGES_PLAN.reqsPerMonth,
  price: `$${PAGES_PLAN.monthlyPrice.USD}`,
  perThousand: `$${pricePerThousand(PAGES_PLAN, 'USD')}`
}

export const FIRECRAWL_AI_CREDITS = LLM_FORMAT_CREDITS

export const PROVIDERS = [
  APIFY_BILLING,
  { ...MICROLINK_BILLING, href: '/scraping' },
  {
    name: 'Bright Data',
    href: 'https://brightdata.com/pricing',
    unit: 'Records, requests, page loads or GB, by product',
    free: '5,000 credits a month',
    planNote: 'Pay as you go'
  },
  FIRECRAWL_BILLING,
  {
    name: 'Zyte',
    href: 'https://www.zyte.com/pricing/',
    unit: '$0.13 to $16.08 per 1,000 pages, by site and rendering',
    free: '$5 of usage, once',
    planNote: 'Pay as you go'
  },
  {
    name: 'Octoparse',
    href: 'https://www.octoparse.com/pricing',
    unit: 'Rows on the small plans, cloud capacity on the larger ones',
    free: '2,000 rows a month',
    plan: { price: 19, quota: 10000, unit: 'rows' }
  },
  {
    name: 'Browserbase',
    href: '/alternative/browserbase',
    unit: 'Hours of browser time, plus proxy traffic',
    free: '1 browser hour a month',
    plan: { price: 20, quota: 100, unit: 'browser hours' }
  },
  {
    name: 'Crawlee',
    href: 'https://crawlee.dev',
    unit: 'Nothing. You pay for your own servers and proxies',
    free: 'All of it, open source',
    planNote: 'None'
  }
]

export const BillingTable = () => <ProviderBillingTable providers={PROVIDERS} />
