import React from 'react'

import { Link } from 'components/elements/Link'

import {
  FREE_PLAN_REQUESTS_PER_DAY,
  KEYLESS_REQUESTS_PER_DAY
} from 'helpers/free-tier'
import {
  ALTERNATIVES,
  ALTERNATIVES_INDEX_HREF,
  alternativeHref
} from 'helpers/alternatives'

const PAGE_URL = `https://microlink.io${ALTERNATIVES_INDEX_HREF}`

export const META = {
  title: 'Alternatives and Comparisons',
  description:
    'Microlink compared with Puppeteer, Playwright, Firecrawl, ScrapingBee, Urlbox, Clearbit and more: pricing math, feature tables and what the other tool does better.'
}

export const HERO = {
  title: 'Every comparison, side by side',
  caption:
    'Each page puts Microlink next to one tool: the pricing math, a feature table built from their own docs, and what that tool does that Microlink does not.'
}

export const CTA = {
  caption:
    'Point one request at a URL you already process and compare the response with what you get today.',
  cta: 'alternatives:footer-cta',
  links: [{ href: '/docs/guides', label: 'Read the guides' }]
}

export const FAQ_CAPTION =
  'How the comparisons are made and what a Microlink request costs.'

export const FAQ_ITEMS = [
  {
    question: 'Where do the competitor numbers come from?',
    text: 'From each vendor’s own pricing page and documentation, linked from the page that uses them. Every page also names what the other tool does that Microlink does not, so the comparison holds up when you check it. For comparisons written by others, see where Microlink is featured.',
    answer: (
      <div>
        From each vendor’s own pricing page and documentation, linked from the
        page that uses them. Every page also names what the other tool does that
        Microlink does not, so the comparison holds up when you check it. For
        comparisons written by others, see{' '}
        <Link href='/featured'>where Microlink is featured</Link>.
      </div>
    )
  },
  {
    question: 'How does Microlink price a request?',
    text: 'One request per API call, whatever the call returns: a screenshot, a PDF, markdown, metadata or all of them together. Self-serve Pro plans cost $1.07 per 1,000 requests, from $49 for 46,000 a month, and a response served from cache is not counted.',
    answer: (
      <div>
        One request per API call, whatever the call returns: a screenshot, a
        PDF, markdown, metadata or all of them together. Self-serve{' '}
        <Link href='/pricing'>Pro plans</Link> cost $1.07 per 1,000 requests,
        from $49 for 46,000 a month, and a response served from{' '}
        <Link href='/features/ttl'>cache</Link> is not counted.
      </div>
    )
  },
  {
    question: 'Which screenshot API is the best?',
    text: 'It depends on what you need around the screenshot. Our comparison of the best screenshot APIs in 2026 puts six of them side by side on measured speed and price per 1,000, and says which one fits bulk jobs, uploads to your own bucket, SOC 2 or metadata.',
    answer: (
      <div>
        It depends on what you need around the screenshot.{' '}
        <Link href='/blog/best-screenshot-apis'>
          Best screenshot APIs in 2026
        </Link>{' '}
        puts six of them side by side on measured speed and price per 1,000, and
        says which one fits bulk jobs, uploads to your own bucket, SOC&nbsp;2 or
        metadata.
      </div>
    )
  },
  {
    question: 'Which HTML to PDF API is the best?',
    text: 'It depends on where your documents come from. Our comparison of the best HTML to PDF APIs in 2026 puts five hosted APIs and one self-hosted server side by side on price per 1,000 and billing unit, and says which one fits raw HTML, office files, PDF/A or print typography.',
    answer: (
      <div>
        It depends on where your documents come from.{' '}
        <Link href='/blog/best-html-to-pdf-apis'>
          Best HTML to PDF APIs in 2026
        </Link>{' '}
        puts five hosted APIs and one self-hosted server side by side on price
        per 1,000 and billing unit, and says which one fits raw HTML, office
        files, PDF/A or print typography.
      </div>
    )
  },
  {
    question: 'Which URL to Markdown API is the best for an LLM?',
    text: 'It depends on whether you convert pages you already know or crawl whole sites. Our comparison of the best URL to Markdown APIs in 2026 puts five hosted APIs and one open-source crawler side by side on price, free plans and features, and says which one fits crawling, scanned PDFs, embeddings or self-hosting.',
    answer: (
      <div>
        It depends on whether you convert pages you already know or crawl whole
        sites.{' '}
        <Link href='/blog/best-url-to-markdown-apis-for-llms'>
          Best URL to Markdown APIs in 2026
        </Link>{' '}
        puts five hosted APIs and one open-source crawler side by side on price,
        free plans and features, and says which one fits crawling, scanned PDFs,
        embeddings or self-hosting.
      </div>
    )
  },
  {
    question: 'Can I test it against my own URLs before paying?',
    text: `Yes. A free API key gives ${FREE_PLAN_REQUESTS_PER_DAY} requests a day with proxy, headers and ttl, no credit card, and ${KEYLESS_REQUESTS_PER_DAY} requests a day work with no key at all.`
  },
  {
    question: 'I run Puppeteer or Playwright myself. Where do I start?',
    text: 'With the page for the tool you run. The Puppeteer page lists what you stop running and how /function takes your existing page code. The Playwright page maps each call you make today to a Microlink parameter. Both say when keeping your own browser is the better choice.',
    answer: (
      <div>
        With the page for the tool you run:{' '}
        <Link href='/alternative/puppeteer'>Puppeteer</Link> or{' '}
        <Link href='/alternative/playwright'>Playwright</Link>. The Puppeteer
        page lists what you stop running and how{' '}
        <Link href='/function'>function</Link> takes your existing page code.
        The Playwright page maps each call you make today to a Microlink
        parameter. Both say when keeping your own browser is the better choice.
      </div>
    )
  }
]

export const STRUCTURED = [
  {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: META.title,
    description: META.description,
    url: PAGE_URL,
    mainEntity: {
      '@type': 'ItemList',
      numberOfItems: ALTERNATIVES.length,
      itemListElement: ALTERNATIVES.map(({ slug, name }, index) => ({
        '@type': 'ListItem',
        position: index + 1,
        name: `Microlink vs ${name}`,
        url: `https://microlink.io${alternativeHref(slug)}`
      }))
    }
  },
  {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: FAQ_ITEMS.map(({ question, text }) => ({
      '@type': 'Question',
      name: question,
      acceptedAnswer: {
        '@type': 'Answer',
        text
      }
    }))
  }
]
