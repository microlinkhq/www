import React from 'react'
import { theme, layout } from 'theme'
import Layout from 'components/patterns/Layout'
import Meta from 'components/elements/Meta/Meta'
import { SitemapApi } from 'components/pages/sitemap/api'
import { FAQ_QUESTIONS, TOP_FAQ_ITEMS } from 'components/pages/sitemap/faq'
import { Hero } from 'components/pages/sitemap/hero'
import Faq from 'components/patterns/Faq/Faq'
import faqStructured from 'components/patterns/Faq/faq-structured'
import { OFFER_CURRENCY } from 'helpers/schema-org'

export const Head = () => (
  <Meta
    title='Sitemap Extractor: Find and List All Pages of a Website'
    description='Paste a URL to extract its sitemap and list all the pages of a website, with the date each one last changed. Filter by path, then copy or download the URLs.'
    noSuffix
    schemaType='SoftwareApplication'
    structured={[
      {
        '@context': 'https://schema.org',
        '@type': 'SoftwareApplication',
        '@id': 'https://microlink.io/tools/sitemap',
        name: 'Microlink Sitemap Extractor',
        description:
          'Find and list all the pages of a website from its sitemap, or from its links when it has none. Copy or download the URLs.',
        url: 'https://microlink.io/tools/sitemap',
        applicationCategory: 'DeveloperApplication',
        operatingSystem: 'Web, Platform-Agnostic',
        keywords:
          'sitemap extractor, extract urls from sitemap, find all pages of a website, list all pages of a website, sitemap url extractor',
        provider: {
          '@type': 'Organization',
          name: 'Microlink',
          url: 'https://microlink.io'
        },
        offers: {
          '@type': 'Offer',
          price: '0',
          priceCurrency: OFFER_CURRENCY,
          description: 'Free online tool, no account required.',
          priceValidUntil: '2028-12-31'
        }
      },
      {
        ...faqStructured(TOP_FAQ_ITEMS),
        '@id': 'https://microlink.io/tools/sitemap#faq',
        url: 'https://microlink.io/tools/sitemap'
      }
    ]}
  />
)

const SitemapTool = () => (
  <Layout
    css={theme({
      maxWidth: layout.small,
      width: '100%',
      minWidth: 0,
      mx: 'auto'
    })}
  >
    <Hero />
    <SitemapApi />
    <Faq css={theme({ pt: 0, px: 0 })} questions={FAQ_QUESTIONS} />
  </Layout>
)

export default SitemapTool
