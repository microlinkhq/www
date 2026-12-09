import React, { useState, useCallback, useEffect } from 'react'
import { colors } from 'theme'
import Meta from 'components/elements/Meta/Meta'
import Layout from 'components/patterns/Layout'
import OpenSource, { getRepoStars } from 'components/patterns/OpenSource'
import { Capabilities } from 'components/pages/markdown/capabilities'
import { Chunks } from 'components/pages/markdown/chunks'
import { Clients } from 'components/patterns/Clients'
import { CodeExample } from 'components/pages/markdown/code-example'
import { CallToAction } from 'components/pages/markdown/cta'
import { Hero } from 'components/pages/markdown/hero'
import { Options } from 'components/pages/markdown/options'
import { Playground } from 'components/pages/markdown/playground'
import { Pricing } from 'components/pages/markdown/pricing'
import {
  ProductInformation,
  getFaqQuestions
} from 'components/pages/markdown/product-information'
import toPlainText from 'components/patterns/Faq/to-plain-text'
import { UseCases } from 'components/pages/markdown/use-cases'
import { HERO_LAYOUT } from 'components/pages/markdown/shared'
import { Sources } from 'components/pages/markdown/sources'
import { Timings } from 'components/pages/markdown/timings'
import { TokenSavings } from 'components/pages/markdown/token-savings'
import { FREE_PLAN_REQUESTS_PER_DAY } from 'helpers/free-tier'

const REPOS = ['browserless', 'html-get', 'metascraper']

const FEATURE_LIST = [
  'Web pages, PDFs, docx, xlsx, pptx, odt, rtf and epub files to Markdown',
  'YouTube caption transcripts as Markdown',
  'Chunks for embeddings with exact o200k_base token counts and heading paths',
  'CSS selector scoping and element exclusion',
  'Table of contents, image and link URL removal',
  'YAML frontmatter metadata',
  'Raw Markdown response body with embed=markdown'
]

export const Head = () => (
  <Meta
    title='URL to Markdown API: Pages, PDFs and RAG Chunks'
    description='Convert any URL to clean Markdown with one API call: web pages, PDFs, Office files and YouTube transcripts, in token-counted chunks for RAG. Free API key.'
    structured={{
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'SoftwareApplication',
          '@id': 'https://microlink.io/markdown',
          name: 'Microlink URL to Markdown API',
          description:
            'URL to Markdown API: convert web pages, PDFs, Office documents and YouTube transcripts into clean Markdown with about 80% fewer tokens than raw HTML, or into token-counted chunks for embeddings and RAG.',
          url: 'https://microlink.io/markdown',
          applicationCategory: ['DeveloperApplication', 'WebAPI'],
          featureList: FEATURE_LIST,
          operatingSystem: 'Web, Platform-Agnostic',
          provider: {
            '@type': 'Organization',
            '@id': 'https://microlink.io/about',
            name: 'Microlink',
            url: 'https://microlink.io'
          },
          isPartOf: {
            '@type': 'WebSite',
            '@id': 'https://microlink.io',
            url: 'https://microlink.io',
            name: 'Microlink'
          },
          offers: {
            '@type': 'Offer',
            price: '0',
            priceCurrency: 'USD',
            description: `Free API key with ${FREE_PLAN_REQUESTS_PER_DAY} requests per day and proxy, headers and ttl. Pro plans scale for high concurrency.`
          },
          keywords:
            'url to markdown api, html to markdown api, website to markdown api, webpage to markdown api, pdf to markdown api, docx to markdown, markdown chunking for rag, markdown for llm, youtube transcript to markdown',
          interactionStatistic: {
            '@type': 'InteractionCounter',
            interactionType: {
              '@type': 'https://schema.org/LikeAction'
            },
            userInteractionCount: getRepoStars(REPOS[1]),
            interactionService: {
              '@type': 'WebSite',
              name: 'GitHub',
              url: `https://github.com/microlinkhq/${REPOS[1]}`
            }
          },
          about: [
            {
              '@type': 'Thing',
              name: 'HTML to Markdown Conversion',
              sameAs: 'https://en.wikipedia.org/wiki/Markdown'
            },
            {
              '@type': 'Thing',
              name: 'Application Programming Interface',
              sameAs: 'https://en.wikipedia.org/wiki/API'
            }
          ]
        },
        {
          '@type': 'FAQPage',
          '@id': 'https://microlink.io/markdown#faq',
          mainEntity: getFaqQuestions().map(({ question, answer }) => ({
            '@type': 'Question',
            name: question,
            acceptedAnswer: {
              '@type': 'Answer',
              text: toPlainText(answer)
            }
          }))
        }
      ]
    }}
  />
)

const INITIAL_TIMING_MS = 14

const randomTimingMs = () => Math.floor(Math.random() * (25 - 14 + 1)) + 14

const MarkdownPage = () => {
  const [timingMs, setTimingMs] = useState(INITIAL_TIMING_MS)
  const [timingUrl, setTimingUrl] = useState('https://stripe.com')
  const [timingHistory, setTimingHistory] = useState([
    { ms: INITIAL_TIMING_MS, url: 'https://stripe.com' }
  ])

  useEffect(() => {
    const ms = randomTimingMs()
    setTimingMs(prev => (prev === INITIAL_TIMING_MS ? ms : prev))
    setTimingHistory(prev =>
      prev.map(entry =>
        entry.ms === INITIAL_TIMING_MS ? { ...entry, ms } : entry
      )
    )
  }, [])

  const handleRequestTiming = useCallback((ms, url) => {
    setTimingMs(ms)
    setTimingUrl(url)
    setTimingHistory(prev => {
      const filtered = prev.filter(e => e.url !== url)
      return [{ ms, url }, ...filtered].slice(0, 20)
    })
  }, [])

  return (
    <Layout>
      <Hero onRequestTiming={handleRequestTiming} heroLayout={HERO_LAYOUT} />
      <Timings
        timingMs={timingMs}
        timingUrl={timingUrl}
        timingHistory={timingHistory}
      />
      <Capabilities />
      <Sources />
      <Chunks />
      <Options />
      <CodeExample />
      <Clients />
      <Pricing />
      <OpenSource
        repos={REPOS}
        accent={colors.orange7}
        caption='The Markdown conversion runs on open source libraries we maintain. Read the code, contribute, or run it yourself.'
      />
      <Playground />
      <TokenSavings />
      <UseCases />
      <ProductInformation />
      <CallToAction />
    </Layout>
  )
}

export default MarkdownPage
