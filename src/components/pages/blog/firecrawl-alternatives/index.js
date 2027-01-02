import React from 'react'

import {
  APIFY_BILLING,
  FIRECRAWL_BILLING,
  MICROLINK_BILLING,
  PRICES_CHECKED,
  ProviderBillingTable
} from 'components/pages/blog/provider-billing'
import {
  COMPETITOR_CREDITS as FIRECRAWL_CREDITS,
  COMPETITOR_PRICE as FIRECRAWL_PRICE,
  LLM_FORMAT_SURCHARGE,
  PDF_JOB_CREDITS,
  PDF_JOB_PAGES,
  PDF_JOB_PLAN,
  PDF_JOB_REPORTS
} from 'components/pages/firecrawl/shared'
import { formatPrice } from 'components/patterns/ProductStory/price-comparison'
import { formatNumber } from 'helpers/format-number'

export { PRICES_CHECKED }

export const SAMPLE_PDF = {
  pages: 152,
  minCharacters: '550,000'
}

export const FIRECRAWL = {
  standardCredits: formatNumber(FIRECRAWL_CREDITS),
  aiSurcharge: LLM_FORMAT_SURCHARGE
}

export const PDF_JOB = {
  reports: formatNumber(PDF_JOB_REPORTS),
  pages: PDF_JOB_PAGES,
  credits: formatNumber(PDF_JOB_CREDITS),
  firecrawlPrice: formatPrice(FIRECRAWL_PRICE),
  microlinkPrice: formatPrice(PDF_JOB_PLAN.monthlyPrice.USD),
  microlinkPlan: PDF_JOB_PLAN.name
}

export const PROVIDERS = [
  MICROLINK_BILLING,
  FIRECRAWL_BILLING,
  {
    name: 'Tavily',
    href: 'https://docs.tavily.com/documentation/api-credits',
    unit: '1 or 2 credits per search, or per 5 pages read',
    free: '1,000 credits a month',
    plan: { price: 30, quota: 4000, unit: 'credits' }
  },
  {
    name: 'Exa',
    href: 'https://exa.ai/pricing',
    unit: 'From $4 per 1,000 searches of up to 10 results, with page text. $1 per 1,000 pages read by URL',
    free: '$10 of usage a month',
    planNote: 'Pay as you go'
  },
  APIFY_BILLING,
  {
    name: 'Crawl4AI Cloud',
    href: 'https://crawl4ai.com/docs/credits',
    unit: '0.05 to 3 credits per page, by effort',
    free: '1,000 credits a month',
    plan: { price: 10, quota: 10000, unit: 'credits' }
  },
  {
    name: 'Jina Reader',
    href: '/alternative/jina-reader',
    unit: 'Tokens in the response',
    free: '10 million tokens, once',
    planNote: 'Pay by tokens'
  },
  {
    name: 'ScrapingBee',
    href: '/alternative/scrapingbee',
    unit: '1 to 75 credits per page, by proxy and rendering',
    free: '1,000 credits, once',
    plan: { price: 19, quota: 100000, unit: 'credits' }
  }
]

export const BillingTable = () => <ProviderBillingTable providers={PROVIDERS} />
