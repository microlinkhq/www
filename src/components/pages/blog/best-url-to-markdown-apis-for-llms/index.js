import React from 'react'
import { PRICE_COMPARISON as FIRECRAWL } from 'components/pages/firecrawl/shared'
import {
  CHECKED_AT as CONTEXT_DEV_CHECKED_AT,
  PRICE_COMPARISON as CONTEXT_DEV,
  PRO_PLAN as CONTEXT_DEV_PRO,
  SCRAPE_ONLY as CONTEXT_DEV_SAME_VOLUME
} from 'components/pages/context-dev/shared'
import {
  PriceTable as PriceTableOf,
  oldestCheck,
  priceRows
} from 'components/pages/blog/price-table'
import { formatPrice } from 'components/patterns/ProductStory/price-comparison'
import { formatNumber } from 'helpers/format-number'
import { DEFAULT_PLAN } from 'helpers/pro-plans'

const CONTEXT_DEV_HREF = '/alternative/context-dev'

const COMPETITOR_PLANS = {
  firecrawl: { ...FIRECRAWL.competitor, href: '/alternative/firecrawl' },
  contextdev: { ...CONTEXT_DEV.competitor, href: CONTEXT_DEV_HREF },
  contextdevPro: {
    name: `Context.dev ${CONTEXT_DEV_PRO.name}`,
    price: CONTEXT_DEV_PRO.price,
    quota: CONTEXT_DEV_PRO.credits,
    unit: 'credits',
    checkedAt: CONTEXT_DEV_CHECKED_AT,
    href: CONTEXT_DEV_HREF
  }
}

export const PRICE_ROWS = priceRows({
  microlink: {
    name: 'Microlink Pro',
    price: DEFAULT_PLAN.monthlyPrice.USD,
    quota: DEFAULT_PLAN.reqsPerMonthTotal,
    unit: 'requests',
    href: '/markdown'
  },
  ...COMPETITOR_PLANS
})

export const PRICES_CHECKED = oldestCheck(COMPETITOR_PLANS)

export const PER_THOUSAND = Object.fromEntries(
  PRICE_ROWS.map(({ key, perThousand }) => [key, perThousand])
)

export const SAME_VOLUME = {
  pages: formatNumber(DEFAULT_PLAN.reqsPerMonthTotal),
  microlink: formatPrice(DEFAULT_PLAN.monthlyPrice.USD),
  contextdev: formatPrice(CONTEXT_DEV_SAME_VOLUME.cost),
  firecrawl: formatPrice(FIRECRAWL.competitor.price)
}

export const PriceTable = () => <PriceTableOf rows={PRICE_ROWS} />
