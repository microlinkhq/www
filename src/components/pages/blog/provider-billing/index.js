import React from 'react'

import { Link } from 'components/elements/Link'
import { Table, Tbody, Td, Th, Thead, Tr } from 'components/markdown/Table'
import {
  COMPETITOR_FREE_CREDITS as FIRECRAWL_FREE_CREDITS,
  LLM_FORMAT_CREDITS
} from 'components/pages/firecrawl/shared'
import { formatPrice } from 'components/patterns/ProductStory/price-comparison'
import { formatNumber } from 'helpers/format-number'
import { FREE_PLAN_REQUESTS_PER_DAY } from 'helpers/free-tier'
import { DEFAULT_PLAN } from 'helpers/pro-plans'

export const PRICES_CHECKED = 'January 2027'

export const MICROLINK_BILLING = {
  name: 'Microlink',
  href: '/markdown',
  unit: '1 request per URL, whatever it returns',
  free: `${FREE_PLAN_REQUESTS_PER_DAY} requests a day`,
  plan: {
    price: DEFAULT_PLAN.monthlyPrice.USD,
    quota: DEFAULT_PLAN.reqsPerMonthTotal,
    unit: 'requests'
  }
}

export const FIRECRAWL_BILLING = {
  name: 'Firecrawl',
  href: '/alternative/firecrawl',
  unit: `1 credit per page or PDF page, ${LLM_FORMAT_CREDITS} with AI JSON`,
  free: `${formatNumber(FIRECRAWL_FREE_CREDITS)} credits a month`,
  plan: { price: 19, quota: 15000, unit: 'credits' }
}

export const APIFY_BILLING = {
  name: 'Apify',
  href: 'https://apify.com/pricing',
  unit: 'Results or compute, set by each scraper',
  free: '$5 of usage a month',
  planNote: '$19, all of it usage'
}

const planLabel = ({ plan, planNote }) =>
  plan
    ? `${formatPrice(plan.price)} for ${formatNumber(plan.quota)} ${plan.unit}`
    : planNote

export const ProviderBillingTable = ({ providers }) => (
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
      {providers.map(provider => (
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
