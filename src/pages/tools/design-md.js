import React from 'react'
import { theme } from 'theme'
import Layout from 'components/patterns/Layout'
import Meta from 'components/elements/Meta/Meta'
import { Hero } from 'components/pages/design-md/hero'
import Faq from 'components/patterns/Faq/Faq'
import { Link } from 'components/elements/Link'
import { KEYLESS_REQUESTS_PER_DAY } from 'helpers/free-tier'
import { OFFER_CURRENCY } from 'helpers/schema-org'

const PAGE_URL = 'https://microlink.io/tools/design-md'
const RESULTS_MAX_WIDTH = '1200px'

const BRAND_DOCS = '/docs/api/parameters/brand'

const BrandApi = () => <Link href={BRAND_DOCS}>Brand API</Link>

const TOP_FAQ_ITEMS = [
  {
    question: 'What is a DESIGN.md file?',
    text: 'A DESIGN.md is a plain-text description of a design system: YAML tokens for colors, typography, radius, spacing, motion and components, followed by prose sections. Coding agents such as Claude Code, Cursor and Codex read it to build UI that matches a brand.',
    answer: (
      <>
        <div>
          A <b>DESIGN.md</b> is a plain-text description of a design system:
          YAML tokens for colors, typography, radius, spacing, motion and
          components, followed by prose sections an agent can reason about.
        </div>
        <div>
          It follows the open{' '}
          <Link href='https://github.com/google-labs-code/design.md/blob/main/docs/spec.md'>
            DESIGN.md format
          </Link>
          , so Claude Code, Cursor and Codex can read it without a plugin.
        </div>
      </>
    )
  },
  {
    question: 'How do I create a DESIGN.md file?',
    text: 'Enter a domain, pick the light or dark color scheme, and press Generate. The page previews the colors, fonts, type scale and components it found, then you copy or download the DESIGN.md. Try stripe.com, linear.app or vercel.com to see DESIGN.md examples.',
    answer: (
      <>
        <div>
          Enter a domain, pick the <b>light</b> or <b>dark</b> color scheme, and
          press Generate. The page previews the colors, fonts, type scale and
          components it found, then you copy or download the DESIGN.md.
        </div>
        <div>
          Try stripe.com, linear.app or vercel.com to see DESIGN.md examples.
        </div>
      </>
    )
  },
  {
    question: 'How does the generator extract a design system?',
    text: 'It calls the Microlink Brand API, which opens the page in a real browser and reads the computed styles: the colors a control, a link or a brand variable uses, the fonts and type scale, spacing, radius, shadows, motion and component states. No language model writes the file: it is built from that answer in your browser, so the same site always gives the same DESIGN.md.',
    answer: (
      <>
        <div>
          It calls the <BrandApi />, which opens the page in a real browser and
          reads its <b>computed styles</b>: the{' '}
          <Link href={`${BRAND_DOCS}/colors`}>colors</Link> a control, a link or
          a brand variable uses, the{' '}
          <Link href={`${BRAND_DOCS}/typography`}>fonts and type scale</Link>,{' '}
          <Link href={`${BRAND_DOCS}/layout`}>
            spacing, radius, shadows, motion
          </Link>{' '}
          and <Link href={`${BRAND_DOCS}/components`}>component states</Link>.
        </div>
        <div>
          No language model writes the file: it is built from that answer in
          your browser, so the same site always gives the same DESIGN.md.
        </div>
      </>
    )
  },
  {
    question: 'How do I use the file with my coding agent?',
    text: 'Download the file, save it as DESIGN.md in the root of your repository, and ask your agent to restyle a page using only its tokens.',
    answer: (
      <div>
        Download the file, save it as <b>DESIGN.md</b> in the root of your
        repository, and ask your agent to restyle a page using only its tokens.
        The page gives you a prompt to copy.
      </div>
    )
  },
  {
    question: 'Is the DESIGN.md generator free?',
    text: `Yes. It needs no login and no credit card, within the free plan of ${KEYLESS_REQUESTS_PER_DAY} requests per day. Call the Brand API from your code with an API key to read more sites.`,
    answer: (
      <div>
        Yes. It needs no login and no credit card, within the free plan of{' '}
        {KEYLESS_REQUESTS_PER_DAY} requests per day. Call the <BrandApi /> from
        your code with an API key to read more sites.
      </div>
    )
  },
  {
    question: 'Why does a font show as blocked?',
    text: 'The preview loads each font file the page uses. Some sites only serve their fonts to their own domain, so the browser refuses the file here and the preview falls back to the next font in the stack. The DESIGN.md still names the real family.',
    answer: (
      <div>
        The preview loads each font file the page uses. Some sites only serve
        their fonts to their own domain, so the browser refuses the file here
        and the preview falls back to the next font in the stack. The DESIGN.md
        still names the real family.
      </div>
    )
  }
]

export const Head = () => (
  <Meta
    title='DESIGN.md Generator: Extract Any Website’s Design System'
    description='Free DESIGN.md generator. Extract any website’s colors, fonts, type scale, components and spacing, and download a DESIGN.md for Claude Code, Cursor or Codex.'
    noSuffix
    schemaType='SoftwareApplication'
    structured={[
      {
        '@context': 'https://schema.org',
        '@type': 'SoftwareApplication',
        '@id': PAGE_URL,
        name: 'Microlink DESIGN.md Generator',
        description:
          'Extract a website’s design system from its computed styles and download it as a DESIGN.md file for coding agents.',
        url: PAGE_URL,
        applicationCategory: 'DeveloperApplication',
        operatingSystem: 'Web, Platform-Agnostic',
        keywords:
          'design.md generator, design.md file, design extractor, extract design system from website, design tokens, brand colors, website fonts',
        provider: {
          '@type': 'Organization',
          name: 'Microlink',
          url: 'https://microlink.io'
        },
        offers: {
          '@type': 'Offer',
          price: '0',
          priceCurrency: OFFER_CURRENCY,
          description: 'Free online tool with no login required.',
          priceValidUntil: '2028-12-31'
        }
      },
      {
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        '@id': `${PAGE_URL}#faq`,
        url: PAGE_URL,
        mainEntity: TOP_FAQ_ITEMS.map(({ question, text }) => ({
          '@type': 'Question',
          name: question,
          acceptedAnswer: {
            '@type': 'Answer',
            text
          }
        }))
      }
    ]}
  />
)

const DesignMdTool = () => (
  <Layout
    css={theme({
      maxWidth: RESULTS_MAX_WIDTH,
      width: '100%',
      minWidth: 0,
      mx: 'auto',
      px: [3, 4]
    })}
  >
    <Hero />
    <Faq css={theme({ pt: 0, px: 0 })} questions={TOP_FAQ_ITEMS} />
  </Layout>
)

export default DesignMdTool
