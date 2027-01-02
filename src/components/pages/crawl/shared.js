import React from 'react'
import { colors } from 'theme'

import { Link } from 'components/elements/Link'
import {
  FREE_PLAN_CONCURRENT_REQUESTS,
  FREE_PLAN_REQUESTS_PER_DAY
} from 'helpers/free-tier'
import { DEFAULT_TTL_HOURS, DETACHED_RESULT_HOURS } from 'helpers/plan-timeouts'

export const ACCENT = colors.violet7

const FREE_CRAWL_PAGES = FREE_PLAN_REQUESTS_PER_DAY - 2

export const META = {
  title: 'Website Crawler API: Crawl a Site with One Call',
  description:
    'Crawl a website with one API call. Get Markdown, JSON, screenshots or PDFs of the pages in its sitemap, up to 10,000, or receive them in a webhook.',
  structuredName: 'Microlink Crawl API',
  structuredDescription:
    'An API that runs the same request on the pages of a website in the background, and returns the Markdown, JSON, screenshot or PDF of each one.',
  keywords: [
    'website crawler api',
    'crawl api',
    'crawl a website',
    'website to markdown',
    'site crawler'
  ],
  about: [
    {
      name: 'Web crawler',
      sameAs: 'https://en.wikipedia.org/wiki/Web_crawler'
    }
  ]
}

export const HERO = {
  title: 'Crawl a website',
  titleAccent: 'with one call',
  description:
    'Send the address of a site and what you want from each page. Microlink requests the pages in the background, and you read all the results with the same call.',
  note: 'A real answer, shortened. The first call answers that the crawl started, and the same call returns the pages when it ends. The JavaScript SDK waits for you.',
  cta: 'crawl:hero'
}

export const HOW = {
  title: 'You don’t run the queue.',
  caption: (
    <>
      Microlink reads the{' '}
      <Link href='/docs/api/parameters/sitemap'>sitemap</Link> of the site,
      follows its robots.txt, and sends your request to each page. Add{' '}
      <Link href='/docs/api/parameters/crawl#depth'>depth</Link> to follow links
      too. Repeat the same call to see the progress and get the pages, or
      receive them in a webhook.
    </>
  )
}

export const OUTPUTS = {
  title: 'What you get from each page.',
  caption:
    'A crawl runs one request on every page, with the parameters you already use. Ask for one of these, or several together, and each page still counts as one request.',
  items: [
    {
      title: 'Markdown',
      href: '/markdown',
      description: 'The content of each page, ready for a language model.'
    },
    {
      title: 'JSON',
      href: '/scraping',
      description: 'The fields you choose, with CSS selectors.'
    },
    {
      title: 'Metadata',
      href: '/metadata',
      description: 'Title, description, image, author and date.'
    },
    {
      title: 'Screenshots',
      href: '/screenshot',
      description: 'The screen or the full page, as an image.'
    },
    {
      title: 'PDF',
      href: '/pdf',
      description: 'Each page as a document.'
    },
    {
      title: 'HTML',
      href: '/html',
      description: 'The page after its JavaScript ran.'
    }
  ]
}

export const COST = {
  title: 'What 50 pages cost.',
  caption:
    'Starting the crawl is 1 request, each page is 1, and each call that checks it or reads its pages is 1. A browser, a proxy or an extra output adds nothing.'
}

export const PRICING_CAPTION = `The free plan has ${FREE_PLAN_REQUESTS_PER_DAY}\u00a0requests a day: enough to try a crawl of ${FREE_CRAWL_PAGES} pages and read it once. No credit card.`

export const WEBHOOK = {
  title: 'Get the pages in a webhook.',
  caption:
    'Add an address of yours to the call that starts the crawl. When the crawl ends, Microlink sends the pages there, signed with your API key.',
  note: (
    <>
      It needs an API key and a public https address. A delivery that your
      server doesn’t accept is tried again for up to {DETACHED_RESULT_HOURS}{' '}
      hours, and it is never counted as a request. It holds about 8&nbsp;MB of
      pages. When there are more, its cursor reads the rest. The{' '}
      <Link href='/docs/guides/common/crawl-a-site'>guide</Link> has a complete
      server.
    </>
  )
}

export const LIMITS = {
  title: 'What it doesn’t do.',
  caption: 'Better to know now than after you build on it.',
  items: [
    {
      title: 'It doesn’t follow links unless you ask',
      description:
        'It requests the pages in the sitemap or, when a site has none, the pages linked from the address you send. Set depth to follow links too, up to 5 away from where it starts.'
    },
    {
      title: 'It takes up to 10,000 pages',
      description:
        'You always set the limit, and the crawl never requests more pages than that. For a bigger site, start one crawl for each section.'
    },
    {
      title: 'It splits a big answer',
      description:
        'An answer or a webhook holds about 8 MB of pages. A cursor reads the next part, and each part you read is 1 request.'
    },
    {
      title: 'It can’t be cancelled',
      description:
        'A crawl goes on until its last page, 24 hours, the end of your requests, or an error that stops it. Pages that finished are kept.'
    },
    {
      title: 'It doesn’t retry a failed page',
      description:
        'The page comes back with its error, and it counts. The rest of the crawl goes on, and you can request that page again.'
    },
    {
      title: 'It doesn’t include subdomains',
      description:
        'A crawl reads one host. Start another one for docs.example.com or blog.example.com.'
    },
    {
      title: 'It doesn’t use your whole plan',
      description:
        'All your crawls together use at most half of the requests your plan runs at once, and at most 10 pages of the same site.'
    },
    {
      title: 'It doesn’t mix with everything',
      description: 'You can’t add force, embed, stream or sitemap to a crawl.'
    }
  ]
}

export const CTA = {
  outcome: 'crawling your first site',
  cta: 'crawl:footer-cta'
}

export const FAQ_CAPTION = 'What people ask before they start the first crawl.'

export const FAQ_ITEMS = [
  {
    question: 'What is a website crawler API?',
    text: 'A service that reads many pages of a website for you. You send one address, and it finds the pages, opens each one and returns what is in them. The queue, the browser and the proxies run on our side.'
  },
  {
    question: 'Can I choose which pages to crawl?',
    answer: (
      <div>
        Yes. Patterns such as /docs/* keep the pages you want or leave some out.
        To see the list first, use the{' '}
        <Link href='/tools/sitemap'>sitemap tool</Link>: listing the pages is a
        single request, and the crawl takes the same patterns.
      </div>
    )
  },
  {
    question: 'Can it reach pages that are not in the sitemap?',
    answer: (
      <div>
        Yes, with <Link href='/docs/api/parameters/crawl#depth'>depth</Link>.
        The crawl then follows links on the same site, under the page you send,
        from 1 to 5 away from where it starts. It stops at your limit, and each
        page it finds is one request.
      </div>
    )
  },
  {
    question: 'How long does a crawl take?',
    answer: (
      <div>
        It depends on the site and on what you ask for. Up to 10 pages of a site
        are requested at once, fewer on a small plan, and each one takes as long
        as a normal request. While it runs, the answer says how many pages are
        done and how long to wait before you ask again.
      </div>
    )
  },
  {
    question: 'What happens when a page blocks bots?',
    answer: (
      <div>
        The same as in a normal request: with an API key, the free one included,
        it goes through a <Link href='/features/proxy'>proxy</Link>. If the page
        still refuses, it comes back with an error and the crawl goes on.
      </div>
    )
  },
  {
    question: 'What happens if I run out of requests?',
    text: `The crawl stops and keeps the pages it has. They expire ${DEFAULT_TTL_HOURS} hours after it ends, or after the ttl you sent. When your quota comes back after that, the same call starts a new crawl, and you pay for it again. To have more time, send a longer ttl in the first call. It needs an API key, the free one included. A webhook avoids the wait: it gets up to about 8 MB of the pages without using a request.`
  },
  {
    question: 'Does it respect robots.txt?',
    text: 'Yes. A page that robots.txt doesn’t allow is not requested, and the answer says how many were left out.'
  },
  {
    question: 'Can I crawl the same site every week?',
    answer: (
      <div>
        Yes. {DEFAULT_TTL_HOURS} hours after a crawl ends, the same call starts
        a new one. If you send a{' '}
        <Link href='/docs/api/parameters/ttl'>ttl</Link>, make sure the crawl
        expires before your next one, or the call returns the old pages. The
        answer with the pages says when the crawl ended, so you can tell.
      </div>
    )
  },
  {
    question: 'What can I try for free?',
    answer: (
      <div>
        A crawl of {FREE_CRAWL_PAGES}&nbsp;pages a day. The free plan has{' '}
        {FREE_PLAN_REQUESTS_PER_DAY} requests a day and runs{' '}
        {FREE_PLAN_CONCURRENT_REQUESTS} at a time. The webhook needs an API key,
        and a free one works.
      </div>
    )
  }
]
