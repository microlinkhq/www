import React from 'react'

import Meta from 'components/elements/Meta/Meta'
import { CallToAction } from 'components/patterns/CallToAction'
import Layout from 'components/patterns/Layout'
import OpenSource, { getRepoStars } from 'components/patterns/OpenSource'
import {
  ProductFaq,
  ProductPricing,
  productStructured,
  toFaqQuestions
} from 'components/patterns/ProductStory'
import { Cost } from 'components/pages/crawl/cost'
import { Hero } from 'components/pages/crawl/hero'
import {
  Comparison,
  HowItWorks,
  Limits,
  Outputs,
  Webhook
} from 'components/pages/crawl/sections'
import {
  ACCENT,
  CTA,
  FAQ_CAPTION,
  FAQ_ITEMS,
  META,
  PRICING_CAPTION
} from 'components/pages/crawl/shared'

const REPOS = ['browserless', 'html-get', 'metascraper']

export const Head = () => (
  <Meta
    title={META.title}
    description={META.description}
    structured={productStructured({
      path: '/crawl',
      name: META.structuredName,
      description: META.structuredDescription,
      keywords: META.keywords,
      about: META.about,
      stars: getRepoStars(REPOS[0]),
      starsRepo: REPOS[0],
      faqItems: FAQ_ITEMS
    })}
  />
)

const CrawlPage = () => (
  <Layout>
    <Hero />
    <HowItWorks />
    <Outputs />
    <Cost />
    <ProductPricing caption={PRICING_CAPTION} />
    <Webhook />
    <Limits />
    <Comparison />
    <OpenSource
      repos={REPOS}
      accent={ACCENT}
      caption='The browser, the fetching and the extraction run on open source libraries we maintain. Read the code, or run it yourself.'
    />
    <ProductFaq caption={FAQ_CAPTION} questions={toFaqQuestions(FAQ_ITEMS)} />
    <CallToAction id='cta' {...CTA} />
  </Layout>
)

export default CrawlPage
