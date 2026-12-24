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
import { BrandCapabilitiesVisual } from 'components/pages/brand/capabilities-visual'
import { Hero } from 'components/pages/brand/hero'
import {
  ACCENT,
  TIMINGS_ACCENT,
  TIMINGS,
  CAPABILITIES,
  PRICING_CAPTION,
  CTA,
  FAQ_TITLE,
  FAQ_CAPTION,
  FAQ_ITEMS,
  META
} from 'components/pages/brand/shared'
import { FREE_PLAN_REQUESTS_PER_DAY } from 'helpers/free-tier'
import { CACHE_TTL_RANGE } from 'helpers/plan-timeouts'

const FEATURES = [
  {
    title: 'One Browser Render',
    description:
      'Colors, typography, layout and components come from the same render, with stylesheets and fonts loaded, so every value describes the same page.'
  },
  {
    title: 'Color Roles, Not a Guess',
    description:
      'Primary, accent, background, surface, text and border are assigned by role, next to a palette that says how much of the page each color covers.'
  },
  {
    title: 'Font Files Included',
    description:
      'Every family arrives with its role, fallbacks, weights, source and the URLs of its font files.'
  },
  {
    title: 'Logo Variants',
    description:
      'The icon, the wordmark and the dark version come back as separate assets with their type and exact dimensions.'
  },
  {
    title: 'CSS Variables',
    description:
      'Up to 100 custom properties that set a color, a length or a font come back by name, with colors in hex, so your tokens map across.'
  },
  {
    title: 'Never Guessed',
    description:
      'A value the page does not define is null. What you get back is what the page uses, nothing invented to fill a field.'
  },
  {
    title: 'Edge Cached Responses',
    description: `Configurable TTL from ${CACHE_TTL_RANGE}. Cache hits are free and return instantly, and the light and dark themes cache apart.`
  },
  {
    title: '99.9% Uptime SLA',
    description:
      'Paid plans come with a 99.9% uptime SLA, so a design read in production is there when your app asks for it.'
  },
  {
    title: 'Free Tier',
    description: `Start with a free API key: ${FREE_PLAN_REQUESTS_PER_DAY}\u00a0requests per day, no credit card.`
  }
]

const REPOS = ['browserless', 'metascraper', 'html-get']

export const Head = () => (
  <Meta
    title={META.title}
    description={META.description}
    structured={productStructured({
      path: '/brand',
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

const BrandPage = () => (
  <Layout>
    <Hero />
    <ProductTimings accent={TIMINGS_ACCENT} {...TIMINGS} />
    <ProductCapabilities
      {...CAPABILITIES}
      accent={ACCENT}
      visual={<BrandCapabilitiesVisual />}
    />
    <ProductPricing caption={PRICING_CAPTION} />
    <OpenSource
      repos={REPOS}
      accent={ACCENT}
      caption='The Microlink brand API runs on open source: browserless renders the page and measures its design, metascraper finds the logo. Explore the code, contribute, or run it yourself.'
    />
    <Features
      css={theme({ px: 4, py: SECTION_VERTICAL_SPACING })}
      title={
        <Subhead css={theme({ width: '100%', textAlign: 'left' })}>
          Extract design tokens{' '}
          <span
            css={{
              display: 'block',
              color: ACCENT,
              width: '100%',
              textAlign: 'left'
            }}
          >
            from any website.
          </span>
        </Subhead>
      }
      caption={
        <>
          Every site has a design system, and few of them publish it. One
          request reads it from the rendered page through the{' '}
          <Link href='/docs/api/parameters/brand'>brand parameter</Link>, and
          returns it as JSON your app or agent can build with.
        </>
      }
      features={FEATURES}
    />
    <ProductFaq
      title={FAQ_TITLE}
      caption={FAQ_CAPTION}
      questions={toFaqQuestions(FAQ_ITEMS)}
    />
    <CallToAction id='cta' {...CTA} />
  </Layout>
)

export default BrandPage
