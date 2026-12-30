import React from 'react'
import { colors } from 'theme'

import { Link } from 'components/elements/Link'
import {
  FREE_PLAN_CONCURRENT_REQUESTS,
  FREE_PLAN_REQUESTS_PER_DAY
} from 'helpers/free-tier'
import { DETACHED_RESULT_HOURS } from 'helpers/plan-timeouts'

export const ACCENT = colors.violet7

const FREE_CRAWL_PAGES = FREE_PLAN_REQUESTS_PER_DAY - 2

export const META = {
  title: 'Website Crawler API: Crawl a Site with One Call',
  description:
    'Crawl a website with one API call. Get Markdown, JSON, screenshots or PDFs of every page in its sitemap, in one answer or a signed webhook.',
  structuredName: 'Microlink Crawl API',
  structuredDescription:
    'An API that runs the same request on the pages of a website in the background, and returns the Markdown, JSON, screenshot or PDF of each one together.',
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
    'Send the address of a site and what you want from each page. Microlink requests the pages in the background and gives you all the results together.',
  note: 'The answer is a real one, shortened. The first call answers that the crawl started, and the same call returns the pages when it ends.',
  cta: 'crawl:hero'
}

export const HOW = {
  title: 'You don’t run the queue.',
  caption: (
    <>
      Microlink reads the{' '}
      <Link href='/docs/api/parameters/sitemap'>sitemap</Link> of the site,
      follows its robots.txt, and sends your request to each page. Repeat the
      same call to see the progress and get the pages, or receive them in a
      webhook.
    </>
  )
}

export const OUTPUTS = {
  title: 'Any request, on every page.',
  caption:
    'A crawl takes the parameters of a normal request. Ask for one of these, or several together, and each page still counts as one request.',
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
    'Starting the crawl is 1 request, each page is 1, and each time you check it is 1. A browser, a proxy or an extra output adds nothing.'
}

export const PRICING_CAPTION = `The free plan has ${FREE_PLAN_REQUESTS_PER_DAY}\u00a0requests a day: enough to try a crawl of ${FREE_CRAWL_PAGES} pages and read it once. No credit card.`

export const WEBHOOK = {
  title: 'Get the pages in a webhook.',
  caption:
    'Add an address of yours to the call. When the crawl ends, Microlink sends the pages there, signed with your API key.',
  note: (
    <>
      It needs an API key and a public https address. A delivery that your
      server doesn’t accept is tried again for up to {DETACHED_RESULT_HOURS}{' '}
      hours, and it is never counted as a request. The{' '}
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
      title: 'It doesn’t follow links from page to page',
      description:
        'It requests the pages in the sitemap. When a site has none, it requests only the pages linked from the address you send.'
    },
    {
      title: 'It takes up to 10,000 pages',
      description:
        'You always set the limit, so a crawl never costs more pages than you allow. For a bigger site, start one crawl for each section.'
    },
    {
      title: 'It can’t be cancelled',
      description:
        'A crawl goes on until its last page, 24 hours, or the end of your requests. Pages that finished are kept.'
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
      title: 'It leaves half of your plan free',
      description:
        'All your crawls together use at most half of the requests your plan runs at once, and at most 10 pages of the same site.'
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
    text: 'The crawl stops and keeps the pages it has. They wait for you up to 32 days, so you can read them when your quota is back. A webhook gets them without using a request.'
  },
  {
    question: 'Does it respect robots.txt?',
    text: 'Yes. A page that robots.txt doesn’t allow is not requested, and the answer says how many were left out.'
  },
  {
    question: 'Can I crawl the same site every week?',
    answer: (
      <div>
        Yes. Results are kept for {DETACHED_RESULT_HOURS} hours after you read
        them, and then the same call starts a new crawl. Every answer has the
        date the crawl ended, so you know how old its pages are.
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
