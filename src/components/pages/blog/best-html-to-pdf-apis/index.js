import React from 'react'
import { PRICE_COMPARISON as CONVERTAPI } from 'components/pages/convertapi/shared'
import { PRICE_COMPARISON as DOCRAPTOR } from 'components/pages/docraptor/shared'
import {
  COMPETITOR_MB_PER_CREDIT as PDFCROWD_MB_PER_CREDIT,
  PRICE_COMPARISON as PDFCROWD
} from 'components/pages/pdfcrowd/shared'
import {
  COMPETITOR_MB_PER_CREDIT as PDFSHIFT_MB_PER_CREDIT,
  PRICE_COMPARISON as PDFSHIFT,
  SAMPLE_REPORT_MB
} from 'components/pages/pdfshift/shared'
import {
  MICROLINK_PDF_PRICE,
  MICROLINK_PDF_VOLUME
} from 'components/pages/pdf/alternative'
import {
  PriceTable as PriceTableOf,
  competitorPriceRange,
  oldestCheck,
  priceRows
} from 'components/pages/blog/price-table'

const withHref = (slug, { competitor }) => ({
  ...competitor,
  href: `/alternative/${slug}`
})

const COMPETITOR_PLANS = {
  pdfshift: withHref('pdfshift', PDFSHIFT),
  pdfcrowd: withHref('pdfcrowd', PDFCROWD),
  convertapi: withHref('convertapi', CONVERTAPI),
  docraptor: withHref('docraptor', DOCRAPTOR)
}

export const PLANS = {
  microlink: {
    name: 'Microlink Pro',
    price: MICROLINK_PDF_PRICE,
    quota: MICROLINK_PDF_VOLUME,
    unit: 'requests',
    href: '/pdf'
  },
  ...COMPETITOR_PLANS
}

export const PRICE_ROWS = priceRows(PLANS)

export const COMPETITOR_PRICE_RANGE = competitorPriceRange(
  COMPETITOR_PLANS,
  PLANS.microlink
)

export const PRICES_CHECKED = oldestCheck(COMPETITOR_PLANS)

export const MICROLINK_PER_THOUSAND = PRICE_ROWS.find(
  ({ key }) => key === 'microlink'
).perThousand

const competitorRows = PRICE_ROWS.filter(({ key }) => key in COMPETITOR_PLANS)

export const COMPETITOR_PER_THOUSAND = {
  min: competitorRows.at(0).perThousand,
  max: competitorRows.at(-1).perThousand
}

const SAMPLE_PDF_MB = 1

const creditExample = (mb, mbPerCredit) => ({
  mb,
  mbPerCredit,
  credits: Math.ceil(mb / mbPerCredit)
})

export const PDFSHIFT_CREDITS = creditExample(
  SAMPLE_REPORT_MB,
  PDFSHIFT_MB_PER_CREDIT
)

export const PDFCROWD_CREDITS = creditExample(
  SAMPLE_PDF_MB,
  PDFCROWD_MB_PER_CREDIT
)

export const PriceTable = () => <PriceTableOf rows={PRICE_ROWS} />
