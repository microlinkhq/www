import React from 'react'

import Meta from 'components/elements/Meta/Meta'
import { CallToAction } from 'components/patterns/CallToAction'
import Layout from 'components/patterns/Layout'
import OpenSource, { getRepoStars } from 'components/patterns/OpenSource'
import {
  ProductFaq,
  ProductPricing,
  Subhead,
  productStructured,
  toFaqQuestions
} from 'components/patterns/ProductStory'
import { ProductUseCases } from 'components/patterns/UseCaseStory/hub/product-use-cases'
import { Hero } from 'components/pages/scraping/hero'
import { Playground } from 'components/pages/scraping/playground'
import {
  BrowserPages,
  HowItWorks,
  Limits,
  Outputs,
  Rules,
  Types
} from 'components/pages/scraping/sections'
import {
  ACCENT,
  CTA,
  FAQ_CAPTION,
  FAQ_ITEMS,
  META,
  PRICING_CAPTION
} from 'components/pages/scraping/shared'

const USE_CASES = [
  'scraping/website-to-json',
  'scraping/product-prices',
  'scraping/tables-and-lists',
  'scraping/javascript-rendered-pages',
  'scraping/links-and-emails',
  'scraping/load-more-and-pagination'
]

const REPOS = ['browserless', 'html-get', 'metascraper']

export const Head = () => (
  <Meta
    title={META.title}
    description={META.description}
    structured={productStructured({
      path: '/scraping',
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

const ScrapingPage = () => (
  <Layout>
    <Hero />
    <HowItWorks />
    <Rules />
    <Types />
    <BrowserPages />
    <Outputs />
    <Playground />
    <ProductPricing title='One page, one request' caption={PRICING_CAPTION} />
    <Limits />
    <ProductUseCases
      vertical='scraping'
      slugs={USE_CASES}
      title={<Subhead>Scraping, in practice.</Subhead>}
      caption='One job per page, with the rules that do it, code to paste, and the limits to plan for.'
    />
    <OpenSource
      repos={REPOS}
      accent={ACCENT}
      caption='The browser, the fetching and the extraction run on open source libraries we maintain. Read the code, or run it yourself.'
    />
    <ProductFaq caption={FAQ_CAPTION} questions={toFaqQuestions(FAQ_ITEMS)} />
    <CallToAction id='cta' {...CTA} />
  </Layout>
)

export default ScrapingPage
