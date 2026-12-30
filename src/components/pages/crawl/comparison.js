import React from 'react'

import { Link } from 'components/elements/Link'
import { formatCheckedAt } from 'components/patterns/ProductStory/price-comparison'

export const CHECKED_AT = '2026-12-30'

const FIRECRAWL_DOCS = 'https://docs.firecrawl.dev'

export const COMPARISON = {
  title: 'Microlink and Firecrawl, side by side.',
  caption:
    'Both run a crawl in the background. They differ in how they find the pages and in what they count.',
  columns: ['Microlink', 'Firecrawl'],
  competitorKey: 'firecrawl',
  rows: [
    {
      feature: 'How it finds the pages',
      microlink: 'Sitemap',
      firecrawl: 'Sitemap and links',
      note: 'Firecrawl also follows links from page to page. When a site has no sitemap, Microlink requests only the pages linked from the address you send.'
    },
    {
      feature: 'Pages in a crawl',
      microlink: 'You set a limit',
      firecrawl: '10,000 by default',
      note: 'Microlink takes a limit of up to 10,000 and refuses a crawl without one.'
    },
    {
      feature: 'Price of a page',
      microlink: '1 request',
      firecrawl: 'From 1 credit',
      note: 'Firecrawl adds 4 credits per page for JSON, and 1 per PDF page it parses. Microlink also counts the start of the crawl and each check.'
    },
    {
      feature: 'Screenshots of every page',
      microlink: true,
      firecrawl: true
    },
    {
      feature: 'Pages that fail',
      microlink: 'Counted',
      firecrawl: 'Mostly free',
      note: 'Firecrawl doesn’t charge a page that gave no document, or that answered 401, 403 or 429. Both charge a page that answered 404.'
    },
    {
      feature: 'Webhook',
      microlink: 'One, at the end',
      firecrawl: 'One for each page',
      note: 'Microlink sends the pages together. Firecrawl also sends an event when the crawl starts and when it ends.'
    },
    {
      feature: 'How long the results are kept',
      microlink: 'Up to 32 days',
      firecrawl: '24 hours',
      note: 'Microlink keeps them until 24 hours after you first read them, or 32 days if you don’t. Firecrawl counts from the end of the crawl, and later shows them in its activity logs.'
    },
    {
      feature: 'Follows robots.txt',
      microlink: true,
      firecrawl: true
    },
    {
      feature: 'Subdomains in the same crawl',
      microlink: false,
      firecrawl: true
    },
    {
      feature: 'Cancel a running crawl',
      microlink: false,
      firecrawl: true
    }
  ],
  note: (
    <>
      Firecrawl facts come from its docs on{' '}
      <Link href={`${FIRECRAWL_DOCS}/features/crawl`}>crawling</Link>,{' '}
      <Link href={`${FIRECRAWL_DOCS}/webhooks/events`}>webhooks</Link> and{' '}
      <Link href={`${FIRECRAWL_DOCS}/billing`}>billing</Link>, last verified in{' '}
      {formatCheckedAt(CHECKED_AT)}. For plain pages at volume, Firecrawl costs
      less. See the <Link href='/alternative/firecrawl'>full comparison</Link>.
    </>
  )
}
