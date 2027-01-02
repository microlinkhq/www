import React from 'react'

import { Link } from 'components/elements/Link'
import { CACHE_TTL_MAX, DEFAULT_TTL_HOURS } from 'helpers/plan-timeouts'
import { formatCheckedAt } from 'components/patterns/ProductStory/price-comparison'

export const CHECKED_AT = '2027-01-02'

const FIRECRAWL_DOCS = 'https://docs.firecrawl.dev'

export const COMPARISON = {
  title: 'Microlink and Firecrawl, side by side.',
  caption:
    'Both run a crawl in the background. They differ in what you control and in how you get the pages back.',
  columns: ['Microlink', 'Firecrawl'],
  competitorKey: 'firecrawl',
  rows: [
    {
      feature: 'How it finds the pages',
      microlink: 'Sitemap and links',
      firecrawl: 'Sitemap and links',
      note: 'Microlink follows links when you set a depth, from 1 to 5. Without it, Microlink requests the pages in the sitemap or, when a site has none, the pages linked from the address you send.'
    },
    {
      feature: 'Pages in a crawl',
      microlink: 'You set a limit',
      firecrawl: '10,000 by default',
      note: 'Microlink refuses a crawl without a limit, and takes at most 10,000. Firecrawl’s docs name no maximum.'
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
      microlink: `${DEFAULT_TTL_HOURS} hours, or your ttl`,
      firecrawl: '24 hours',
      note: `Both count from the end of the crawl. With Microlink, set ttl with an API key in the first call to keep them longer, up to ${CACHE_TTL_MAX}. Firecrawl later shows them in its activity logs.`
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
