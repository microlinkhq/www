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
import { BrowserPages } from 'components/pages/scraping/browser-pages'
import { Hero } from 'components/pages/scraping/hero'
import { HowItWorks } from 'components/pages/scraping/how-it-works'
import { Limits } from 'components/pages/scraping/limits'
import { Outputs } from 'components/pages/scraping/outputs'
import { Playground } from 'components/pages/scraping/playground'
import { Rules } from 'components/pages/scraping/rules'
import {
  ACCENT,
  CTA,
  FAQ_CAPTION,
  FAQ_ITEMS,
  META,
  PRICING_CAPTION
} from 'components/pages/scraping/shared'
import { Types } from 'components/pages/scraping/types'
import { UseCases } from 'components/pages/scraping/use-cases'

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
    <UseCases />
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
