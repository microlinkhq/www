import React from 'react'
import { SECTION_VERTICAL_SPACING, theme } from 'theme'

import { Link } from 'components/elements/Link'
import Meta from 'components/elements/Meta/Meta'
import Features from 'components/patterns/Features/Features'
import Layout from 'components/patterns/Layout'
import OpenSource, { getRepoStars } from 'components/patterns/OpenSource'
import {
  ProductTimings,
  ProductCapabilities,
  ProductPricing,
  ProductFaq,
  Subhead,
  productStructured,
  toFaqQuestions
} from 'components/patterns/ProductStory'
import { CallToAction } from 'components/patterns/CallToAction'
import { TextCapabilitiesVisual } from 'components/pages/text/capabilities-visual'
import { Hero } from 'components/pages/text/hero'
import {
  ACCENT,
  TIMINGS_ACCENT,
  TIMINGS,
  CAPABILITIES,
  PRICING_CAPTION,
  CTA,
  FAQ_CAPTION,
  FAQ_ITEMS,
  META
} from 'components/pages/text/shared'
import { FREE_PLAN_REQUESTS_PER_DAY } from 'helpers/free-tier'
import { CACHE_TTL_RANGE } from 'helpers/plan-timeouts'

const FEATURES = [
  {
    title: 'Boilerplate Stripped',
    description:
      'Navigation, sidebars, consent banners, ads and footers are removed so the response carries only the content of the page.'
  },
  {
    title: 'JavaScript Rendered First',
    description:
      'Text is extracted after the page hydrates, so client-rendered blogs, docs and single-page apps return their real content.'
  },
  {
    title: 'Built For LLM Pipelines',
    description:
      'Plain text is a fraction of the size of source HTML, cutting the cost and latency of every embedding, classification and summarisation call.'
  },
  {
    title: 'Documents Supported',
    description:
      'PDFs, Word files, spreadsheets and slide decks resolve to text through the same endpoint, so one integration covers pages and documents.'
  },
  {
    title: 'Structure On Demand',
    description:
      'Request markdown alongside text when headings, lists and links matter, and pay for a single render instead of two.'
  },
  {
    title: 'Residential Proxy Resolution',
    description:
      'Route hard targets through residential IPs to get past Cloudflare, DataDome and Akamai without maintaining a proxy pool yourself.'
  },
  {
    title: 'Edge Cached Responses',
    description: `Configurable TTL from ${CACHE_TTL_RANGE}. Cache hits are free, return instantly, and never boot a browser.`
  },
  {
    title: 'Enterprise-Grade Reliability',
    description:
      'Production-ready infrastructure with a 99.9% uptime SLA on paid plans for business-critical content pipelines.'
  },
  {
    title: 'Free Tier',
    description: `Start with a free API key: ${FREE_PLAN_REQUESTS_PER_DAY}\u00a0requests per day with proxy, headers and ttl, no credit card, and pay-as-you-grow pricing that scales with your usage.`
  }
]

const REPOS = ['html-get', 'metascraper', 'browserless']

export const Head = () => (
  <Meta
    title={META.title}
    description={META.description}
    structured={productStructured({
      path: '/text',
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

const TextPage = () => (
  <Layout>
    <Hero />
    <ProductTimings accent={TIMINGS_ACCENT} {...TIMINGS} />
    <ProductCapabilities
      {...CAPABILITIES}
      accent={ACCENT}
      visual={<TextCapabilitiesVisual />}
    />
    <ProductPricing caption={PRICING_CAPTION} />
    <OpenSource
      repos={REPOS}
      accent={ACCENT}
      caption='The Microlink content pipeline is powered by battle-tested open source libraries used by thousands of developers worldwide. Our readable text API is built on an open source foundation: explore the code, contribute, or run it yourself.'
    />
    <Features
      css={theme({ px: 4, py: SECTION_VERTICAL_SPACING })}
      title={
        <Subhead css={theme({ width: '100%', textAlign: 'left' })}>
          Every page, reduced to{' '}
          <span
            css={{
              display: 'block',
              color: ACCENT,
              width: '100%',
              textAlign: 'left'
            }}
          >
            the words that matter.
          </span>
        </Subhead>
      }
      caption={
        <>
          Stop paying model tokens to read navigation bars. Send a URL and get
          back clean prose, ready to embed or prompt with, via the{' '}
          <Link href='/docs/api/parameters/text'>text parameter</Link>.
        </>
      }
      features={FEATURES}
    />
    <ProductFaq caption={FAQ_CAPTION} questions={toFaqQuestions(FAQ_ITEMS)} />
    <CallToAction id='cta' {...CTA} />
  </Layout>
)

export default TextPage
