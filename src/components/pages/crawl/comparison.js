import React from 'react'

import { Link } from 'components/elements/Link'
import { DETACHED_RESULT_HOURS, UNREAD_CRAWL_DAYS } from 'helpers/plan-timeouts'
import { formatCheckedAt } from 'components/patterns/ProductStory/price-comparison'

export const CHECKED_AT = '2026-12-30'

const FIRECRAWL_DOCS = 'https://docs.firecrawl.dev'

export const COMPARISON = {
  title: 'Microlink and Firecrawl, side by side.',
  caption:
    'Both run a crawl in the background. They differ in how they find the pages and in how you get them back.',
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
      note: 'Microlink refuses a crawl without a limit, and takes at most 10,000. Firecrawl’s docs name no maximum.'
    },
    {
      feature: 'JSON from a prompt',
      microlink: false,
      firecrawl: true,
      note: 'Microlink takes CSS selectors. Firecrawl takes a prompt or a schema.'
    },
    {
      feature: 'Screenshots of every page',
      microlink: true,
      firecrawl: true
    },
    {
      feature: 'Webhook',
      microlink: 'One, at the end',
      firecrawl: 'One for each page',
      note: 'Microlink sends up to about 8 MB of pages together, with a cursor for the rest. Firecrawl also sends an event when the crawl starts and when it ends.'
    },
    {
      feature: 'How long the results are kept',
      microlink: `Up to ${UNREAD_CRAWL_DAYS} days`,
      firecrawl: '24 hours',
      note: `Microlink keeps them until ${DETACHED_RESULT_HOURS} hours after you first read them, or ${UNREAD_CRAWL_DAYS} days after the crawl ends if you don’t. Firecrawl counts from the end of the crawl, and later shows them in its activity logs.`
    },
    {
      feature: 'Follows robots.txt',
      microlink: true,
      firecrawl: true
    },
    {
      feature: 'Subdomains in the same crawl',
      microlink: false,
      firecrawl: true,
      note: 'Firecrawl includes them when you turn it on.'
    },
    {
      feature: 'Cancel a running crawl',
      microlink: false,
      firecrawl: true
    }
  ],
  note: (
    <>
      See the <Link href='/alternative/firecrawl'>full comparison</Link>.
      Firecrawl facts were last verified in {formatCheckedAt(CHECKED_AT)}:{' '}
      <Link href={`${FIRECRAWL_DOCS}/features/crawl`}>crawling</Link> ·{' '}
      <Link href={`${FIRECRAWL_DOCS}/webhooks/events`}>webhooks</Link>
    </>
  )
}
