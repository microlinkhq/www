import React from 'react'

import { DashedGridOverlay } from 'components/patterns/DashedGridOverlay'
import Box from 'components/elements/Box'
import Meta from 'components/elements/Meta/Meta'
import { PLANS, STARTING_PRICE_USD } from 'helpers/pro-plans'
import Layout from 'components/patterns/Layout'
import { CurrencyProvider } from 'components/hook/use-currency'
import BookCall from 'components/pages/pricing/book-call'
import PricingFaq, { FAQ_SCHEMA } from 'components/pages/pricing/faq'
import Plans from 'components/patterns/Plans/Plans'
import { theme } from 'theme'
import { FREE_PLAN_REQUESTS_PER_DAY } from 'helpers/free-tier'
import Hero from 'components/pages/pricing/hero'
import Comparison from 'components/pages/pricing/comparison'
import Capabilities from 'components/pages/pricing/capabilities'
import BuildVsBuy from 'components/pages/pricing/build-vs-buy'
import Testimonials from 'components/pages/pricing/testimonials'
import Cta from 'components/pages/pricing/cta'
import { OFFER_CURRENCY } from 'helpers/schema-org'

const PAGE_TITLE = `API Pricing: Free, Then From ${STARTING_PRICE_USD} a Month`

const PAGE_DESCRIPTION = `One request per URL, whatever comes back: Markdown, a screenshot, a PDF or data. Free key with ${FREE_PLAN_REQUESTS_PER_DAY} requests a day, paid plans from ${STARTING_PRICE_USD} a month.`

export const Head = () => {
  const paidOffers = PLANS.map(plan => ({
    '@type': 'Offer',
    sku: plan.id,
    name: `${plan.name} · ${plan.reqsPerMonth} requests / month`,
    price: plan.monthlyPrice[OFFER_CURRENCY].toFixed(2),
    priceCurrency: OFFER_CURRENCY,
    availability: 'https://schema.org/InStock',
    url: 'https://microlink.io/pricing',
    priceSpecification: {
      '@type': 'UnitPriceSpecification',
      price: plan.monthlyPrice[OFFER_CURRENCY].toFixed(2),
      priceCurrency: OFFER_CURRENCY,
      billingIncrement: 1,
      unitCode: 'MON',
      referenceQuantity: {
        '@type': 'QuantitativeValue',
        value: String(plan.reqsPerMonthTotal),
        unitCode: 'C62'
      }
    }
  }))

  const productSchema = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: 'Microlink Pricing',
    description: PAGE_DESCRIPTION,
    brand: { '@type': 'Brand', name: 'Microlink' },
    image: 'https://cdn.microlink.io/logo/logo.png',
    url: 'https://microlink.io/pricing',
    offers: [
      {
        '@type': 'Offer',
        sku: 'free',
        name: `Free · ${FREE_PLAN_REQUESTS_PER_DAY} requests / day`,
        price: '0',
        priceCurrency: OFFER_CURRENCY,
        availability: 'https://schema.org/InStock',
        url: 'https://microlink.io/pricing'
      },
      ...paidOffers
    ]
  }

  return (
    <Meta
      title={PAGE_TITLE}
      description={PAGE_DESCRIPTION}
      structured={[productSchema, FAQ_SCHEMA]}
    />
  )
}

const PricingPage = () => {
  return (
    <CurrencyProvider>
      <Layout css={theme({ position: 'relative' })}>
        <DashedGridOverlay aria-hidden='true' />
        <Box css={theme({ position: 'relative', zIndex: 1 })}>
          <Hero />
          <Plans footer='stats' nameAs='h2' />
          <Testimonials />
          <BookCall />
          <Comparison />
          <BuildVsBuy />
          <Capabilities />
          <PricingFaq />
          <Cta />
        </Box>
      </Layout>
    </CurrencyProvider>
  )
}

export default PricingPage
