import React from 'react'

import { Link } from 'components/elements/Link'
import { Table, Tbody, Td, Th, Thead, Tr } from 'components/markdown/Table'
import {
  COMPETITOR_CREDITS as FIRECRAWL_CREDITS,
  COMPETITOR_FREE_CREDITS as FIRECRAWL_FREE_CREDITS,
  COMPETITOR_PRICE as FIRECRAWL_PRICE,
  LLM_FORMAT_CREDITS,
  LLM_FORMAT_SURCHARGE,
  PDF_JOB_CREDITS,
  PDF_JOB_PAGES,
  PDF_JOB_PLAN,
  PDF_JOB_REPORTS
} from 'components/pages/firecrawl/shared'
import { formatPrice } from 'components/patterns/ProductStory/price-comparison'
import { formatNumber } from 'helpers/format-number'
import { FREE_PLAN_REQUESTS_PER_DAY } from 'helpers/free-tier'
import { DEFAULT_PLAN } from 'helpers/pro-plans'

export const PRICES_CHECKED = 'January 2027'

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
  {
    name: 'Microlink',
    href: '/markdown',
    unit: '1 request per URL, whatever it returns',
    free: `${FREE_PLAN_REQUESTS_PER_DAY} requests a day`,
    plan: {
      price: DEFAULT_PLAN.monthlyPrice.USD,
      quota: DEFAULT_PLAN.reqsPerMonthTotal,
      unit: 'requests'
    }
  },
  {
    name: 'Firecrawl',
    href: '/alternative/firecrawl',
    unit: `1 credit per page or PDF page, ${LLM_FORMAT_CREDITS} with AI JSON`,
    free: `${formatNumber(FIRECRAWL_FREE_CREDITS)} credits a month`,
    plan: { price: 19, quota: 15000, unit: 'credits' }
  },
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
    unit: '$4 to $12 per 1,000 searches of up to 10 results, with page text. $1 per 1,000 extra results or pages read by URL',
    free: '$10 of usage a month',
    planNote: 'Pay as you go'
  },
  {
    name: 'Apify',
    href: 'https://apify.com/pricing',
    unit: 'Results or compute, set by each scraper',
    free: '$5 of usage a month',
    planNote: '$19, all of it usage'
  },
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

const planLabel = ({ plan, planNote }) =>
  plan
    ? `${formatPrice(plan.price)} for ${formatNumber(plan.quota)} ${plan.unit}`
    : planNote

export const BillingTable = () => (
  <Table>
    <Thead>
      <Tr>
        <Th>Provider</Th>
        <Th>What it bills</Th>
        <Th>Free</Th>
        <Th>First paid plan, per month</Th>
      </Tr>
    </Thead>
    <Tbody>
      {PROVIDERS.map(provider => (
        <Tr key={provider.name}>
          <Td>
            <Link href={provider.href}>{provider.name}</Link>
          </Td>
          <Td>{provider.unit}</Td>
          <Td>{provider.free}</Td>
          <Td>{planLabel(provider)}</Td>
        </Tr>
      ))}
    </Tbody>
  </Table>
)
