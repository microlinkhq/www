import React from 'react'

import Meta from 'components/elements/Meta/Meta'
import { CatalogSection } from 'components/pages/free/catalog-section'
import { FAQ_ITEMS } from 'components/pages/free/faq-items'
import { Hero } from 'components/pages/free/hero'
import { CallToAction } from 'components/patterns/CallToAction'
import Layout from 'components/patterns/Layout'
import { ProductFaq, productStructured } from 'components/patterns/ProductStory'

export const Head = () => (
  <Meta
    title='Free APIs for AI Agents and Developers'
    description='Free APIs for screenshots, PDFs, Markdown, search, metadata and web data. One free API key for every API, no credit card. Copy a prompt or run a call.'
    structured={productStructured({
      path: '/free',
      name: 'Microlink free APIs',
      description:
        'Screenshot, PDF, Markdown, search, metadata and web data APIs on one free API key.',
      keywords:
        'free API, free APIs for AI agents, free screenshot API, free web scraping API, free markdown API',
      faqItems: FAQ_ITEMS
    })}
  />
)

const FreePage = () => (
  <Layout>
    <Hero />
    <CatalogSection />
    <ProductFaq title='Frequently asked questions' questions={FAQ_ITEMS} />
    <CallToAction cta='free:footer-cta' outcome='calling every API for free' />
  </Layout>
)

export default FreePage
