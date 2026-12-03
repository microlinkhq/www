import React, { useState, useCallback, useEffect } from 'react'
import { SECTION_VERTICAL_SPACING, colors, theme } from 'theme'
import { Link } from 'components/elements/Link'
import Meta from 'components/elements/Meta/Meta'
import Features from 'components/patterns/Features/Features'
import Layout from 'components/patterns/Layout'
import OpenSource, { getRepoStars } from 'components/patterns/OpenSource'
import { Capabilities } from 'components/pages/markdown/capabilities'
import { Clients } from 'components/patterns/Clients'
import { CodeExample } from 'components/pages/markdown/code-example'
import { CallToAction } from 'components/pages/markdown/cta'
import { Hero } from 'components/pages/markdown/hero'
import { Playground } from 'components/pages/markdown/playground'
import { Pricing } from 'components/pages/markdown/pricing'
import {
  ProductInformation,
  getFaqQuestions
} from 'components/pages/markdown/product-information'
import toPlainText from 'components/patterns/Faq/to-plain-text'
import { UseCases } from 'components/pages/markdown/use-cases'
import { HERO_LAYOUT, Subhead } from 'components/pages/markdown/shared'
import { Timings } from 'components/pages/markdown/timings'
import { TokenSavings } from 'components/pages/markdown/token-savings'
import { FREE_PLAN_REQUESTS_PER_DAY } from 'helpers/free-tier'

const REPOS = ['browserless', 'html-get', 'metascraper']

const FEATURES = [
  {
    title: 'Token Efficient by Default',
    description:
      'Return clean markdown instead of HTML noise so your agents spend context budget on meaning, not markup. Far fewer tokens than raw HTML.'
  },
  {
    title: 'Works on Any Website',
    description:
      'Our HTML to markdown converter processes any public URL without the target site needing CDN opt-in or special configuration. The entire web is your dataset.'
  },
  {
    title: 'Built for Agent Workloads',
    description:
      'Purpose-built for AI crawling, summarization, RAG indexing, LangChain, LlamaIndex, and large-scale LLM data preparation.'
  },
  {
    title: 'Streaming Friendly',
    description:
      'Compact markdown payloads move cleanly through queues, workers, and inference services with lower latency than HTML.'
  },
  {
    title: 'Metadata Included',
    description:
      'Pair markdown content with structured metadata — title, description, author, date — for better chunking, ranking, and traceability.'
  },
  {
    title: 'Fast Integration',
    description:
      'Ship quickly from browser demos, server workers, or SDK clients. One URL in, clean markdown out. Minimal glue code.'
  },
  {
    title: 'Flexible Scope Control',
    description:
      'Extract the whole page, narrow to a CSS selector like main or article, or combine multiple selectors with fallback arrays for precise content targeting.'
  },
  {
    title: 'YAML Frontmatter',
    description:
      'Enable the meta parameter to prepend structured YAML frontmatter — title, author, date, description — for downstream chunking and traceability.'
  },
  {
    title: 'Shortcut Endpoint',
    description:
      'Skip the full API call. Use markdown.microlink.io/{url} for direct markdown output — ideal for quick scripts, curl one-liners, and pipeline prototyping.'
  }
]

export const Head = () => (
  <Meta
    title='URL to Markdown API: Free API Key, No Credit Card'
    description='Convert any web page to clean markdown. Built for AI agents, RAG pipelines, and LLM ingestion with far fewer tokens than raw HTML. Free API key, no credit card.'
    structured={{
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'SoftwareApplication',
          '@id': 'https://microlink.io/markdown',
          name: 'Microlink URL to Markdown API',
          description:
            'Free URL to markdown API — convert any web page to clean markdown with far fewer tokens than raw HTML. Purpose-built for AI agents, RAG ingestion, and LLM content processing at scale.',
          url: 'https://microlink.io/markdown',
          applicationCategory: ['DeveloperApplication', 'WebAPI'],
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
            description: `Free API key with ${FREE_PLAN_REQUESTS_PER_DAY} requests per day and every Pro feature. Pro plans scale for high concurrency.`
          },
          keywords:
            'url to markdown api, url to markdown free, web to markdown api, html to markdown api, url to markdown service, markdown for AI agents, RAG ingestion, LLM preprocessing, token-efficient content',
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
      <CodeExample />
      <Clients />
      <Pricing />
      <OpenSource
        repos={REPOS}
        accent={colors.orange7}
        caption='The Microlink markdown engine is powered by battle-tested open source libraries used by thousands of developers worldwide. Explore the code, contribute, or run it yourself.'
      />
      <Playground />
      <TokenSavings />
      <Features
        css={theme({ px: 4, py: SECTION_VERTICAL_SPACING })}
        title={
          <Subhead
            css={theme({
              width: '100%',
              textAlign: 'left'
            })}
          >
            The best URL to markdown service,{' '}
            <span
              css={theme({
                display: 'block',
                color: 'orange7',
                width: '100%',
                textAlign: 'left'
              })}
            >
              with no compromises.
            </span>
          </Subhead>
        }
        caption={
          <>
            No more custom scrapers or brittle parsing — our URL to markdown API
            lets you convert any web page to markdown with easy integration via
            the{' '}
            <Link href='/docs/guides/content-conversion/url-to-markdown'>
              URL to Markdown API documentation
            </Link>
            .
          </>
        }
        features={FEATURES}
      />
      <UseCases />
      <ProductInformation />
      <CallToAction />
    </Layout>
  )
}

export default MarkdownPage
