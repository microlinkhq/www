import React from 'react'

import { Link } from 'components/elements/Link'
import Text from 'components/elements/Text'

import {
  GradientText,
  alternativeStructured
} from 'components/patterns/ProductStory'
import {
  FREE_PLAN_CONCURRENT_REQUESTS,
  FREE_PLAN_REQUESTS_PER_DAY,
  KEYLESS_REQUESTS_PER_DAY
} from 'helpers/free-tier'
import {
  PLANS,
  TOP_VOLUME,
  planForVolume,
  pricePerThousand
} from 'helpers/pro-plans'
import { formatNumber } from 'helpers/format-number'
import { SLA_STAT } from 'components/patterns/ProductStory/sla-stat'
import { PROXY_LOCATION_COUNTRIES } from 'helpers/proxy-locations'

const SCRAPERAPI_PRICING = 'https://www.scraperapi.com/pricing/'
const SCRAPERAPI_CREDITS =
  'https://docs.scraperapi.com/getting-started/quick-start/credits-and-requests-costs'
const SCRAPERAPI_ASYNC = 'https://docs.scraperapi.com/asynchronous-api/overview'
const SCRAPERAPI_CACHE =
  'https://docs.scraperapi.com/control-and-optimization/cached-responses'
const SCRAPERAPI_GEO =
  'https://docs.scraperapi.com/control-and-optimization/geotargeting/standard-geo'

const STANDARD_PAGES = 100000
const RENDERED_PAGES = 10000
const ULTRA_PREMIUM_PAGES = 1333
const TOP_PLAN_LINKEDIN_PAGES = 716666

const STANDARD_PAGES_LABEL = formatNumber(STANDARD_PAGES)
const RENDERED_PAGES_LABEL = formatNumber(RENDERED_PAGES)
const ULTRA_PREMIUM_PAGES_LABEL = formatNumber(ULTRA_PREMIUM_PAGES)

const planPrice = plan => `$${plan.monthlyPrice.USD}`
const planOffer = plan => `${plan.name} at ${planPrice(plan)}`

const STANDARD_PLAN = planForVolume(STANDARD_PAGES)
const RENDERED_PLAN = planForVolume(RENDERED_PAGES)
const ULTRA_PREMIUM_PLAN = planForVolume(ULTRA_PREMIUM_PAGES)
const LINKEDIN_PLAN = planForVolume(TOP_PLAN_LINKEDIN_PAGES)

export const META = {
  title: 'ScraperAPI Alternative Priced Per Request',
  description:
    'A ScraperAPI alternative priced per request, not per credit. Rendering, proxy routing and the target domain never change what one call costs.'
}

export const HERO = {
  competitor: 'ScraperAPI',
  tagline: 'that prices every URL the same',
  description:
    'On ScraperAPI a page costs 1, 5, 25 or 30 credits, set by the domain and the request flags. Microlink counts one request per call, rendered or proxied, whatever the host.',
  cta: 'alternative-scraperapi:hero',
  ctaLabel: 'Get your free API key',
  secondaryHref: '/docs/guides/data-extraction',
  secondaryLabel: 'Read the extraction guide',
  mqlCode: {
    url: 'https://news.ycombinator.com',
    data: {
      titles: {
        selectorAll: '.titleline > a',
        attr: 'text'
      }
    }
  }
}

export const TIMINGS = {
  title: 'One request',
  subtitle: 'Whatever it returns',
  stats: [
    { healthcheckKey: 'meta', label: 'P95 metadata' },
    { healthcheckKey: 'screenshot', label: 'P95 screenshot' },
    SLA_STAT
  ]
}

export const CREDITS = {
  title: (
    <>
      The <GradientText>URL</GradientText> decides the bill.
    </>
  ),
  caption: `ScraperAPI publishes a credit cost per domain and per flag. The same code pointed at a different host costs 5, 25 or 30 times more, and asking for a rendered page costs 10. A $49 plan is worth ${STANDARD_PAGES_LABEL} pages or ${ULTRA_PREMIUM_PAGES_LABEL}, decided per request rather than at checkout.`,
  columns: ['Request', 'Credits', 'Pages for $49'],
  rows: [
    {
      config: 'Standard domain, no flags',
      credits: '1 credit',
      pages: `${STANDARD_PAGES_LABEL} pages`
    },
    {
      config: 'Amazon, Walmart or eBay',
      credits: '5 credits',
      pages: '20,000 pages'
    },
    {
      config: 'JavaScript rendering',
      credits: '10 credits',
      pages: `${RENDERED_PAGES_LABEL} pages`
    },
    {
      config: 'Cloudflare, DataDome, PerimeterX or Akamai bypass',
      credits: '10 credits',
      pages: `${RENDERED_PAGES_LABEL} pages`
    },
    {
      config: 'Google or Bing',
      credits: '25 credits',
      pages: '4,000 pages'
    },
    {
      config: 'Premium proxy, rendered',
      credits: '25 credits',
      pages: '4,000 pages'
    },
    {
      config: 'LinkedIn',
      credits: '30 credits',
      pages: '3,333 pages'
    },
    {
      config: 'Ultra premium proxy, rendered',
      credits: '75 credits',
      pages: `${ULTRA_PREMIUM_PAGES_LABEL} pages`
    },
    ...PLANS.slice(0, 2).map(plan => ({
      config: `Microlink ${plan.name}, any of the above`,
      credits: '1 request',
      pages: `${plan.reqsPerMonth} pages for ${planPrice(plan)}`
    }))
  ],
  footnote: (
    <>
      Credit costs are ScraperAPI&#39;s own, published in{' '}
      <Link href={SCRAPERAPI_CREDITS}>credits and requests costs</Link>; the $49
      Hobby plan and its {STANDARD_PAGES_LABEL} credits come from their{' '}
      <Link href={SCRAPERAPI_PRICING}>pricing page</Link>
      {
        ', which runs on to 21,500,000 credits at $1,975. The third column is that arithmetic, rounded down. There is no Microlink plan at $49, so the last rows are the two smallest plans on'
      }{' '}
      <Link href='/pricing'>pricing</Link>, with a{' '}
      <Link href='/features/ttl'>cache hit</Link>
      {` not counted at all. Read the prices plainly: for the pages the $49 plan buys at 1 to 30 credits each, the Microlink plan that covers them costs more. The ${RENDERED_PAGES_LABEL} rendered pages need ${planOffer(
        RENDERED_PLAN
      )}, and the ${STANDARD_PAGES_LABEL} standard ones need ${planOffer(
        STANDARD_PLAN
      )}. At 75 credits it flips, and ${planOffer(
        ULTRA_PREMIUM_PLAN
      )} covers those ${ULTRA_PREMIUM_PAGES_LABEL} pages. It also flips on large LinkedIn jobs: 21,500,000 credits are ${formatNumber(
        TOP_PLAN_LINKEDIN_PAGES
      )} LinkedIn pages, which ${planOffer(
        LINKEDIN_PLAN
      )} covers. Ultra premium is paid plans only, and ScraperAPI bills successful requests, 404s included, plus any request the client cancels before 70 seconds.`}
    </>
  )
}

export const COMPARISON = {
  title: (
    <>
      <GradientText>Feature by feature</GradientText>, side by side.
    </>
  ),
  caption: (
    <>
      Both APIs take a URL and give back the page. What differs is the unit on
      the invoice, what arrives with the HTML, and what is on without asking.
      Every ScraperAPI row is taken from their{' '}
      <Link href='https://docs.scraperapi.com/'>documentation</Link> and{' '}
      <Link href={SCRAPERAPI_PRICING}>pricing page</Link>, the last two
      included, where ScraperAPI has capabilities Microlink does not.
    </>
  ),
  columns: ['Microlink', 'ScraperAPI'],
  rows: [
    {
      feature: 'Billing unit',
      href: '/pricing',
      microlink: '1 request',
      scraperapi: '1–75 credits',
      note: 'ScraperAPI: 1 credit flat, 5 on Amazon, Walmart and eBay, 25 on Google and Bing, 30 on LinkedIn, 10 to render, 10 to bypass an anti-bot system, 75 for an ultra premium proxy with rendering. A Microlink request costs the same whatever it carries.'
    },
    {
      feature: 'Browser rendering included',
      href: '/docs/api/parameters/prerender',
      microlink: true,
      scraperapi: 'Opt-in, 10 credits',
      note: 'Microlink runs Chrome by default, and prerender defaults to auto so a page that needs no browser takes the plain HTTP path. On ScraperAPI rendering is the render flag, priced above a flat fetch.'
    },
    {
      feature: 'Response caching',
      href: '/features/ttl',
      microlink: '1 minute to 31 days',
      scraperapi: '10 minutes, ultra premium',
      note: 'Microlink cache hits do not count against the quota. ScraperAPI caching applies only to requests carrying ultra_premium and serves values no older than 10 minutes.'
    },
    {
      feature: 'Pick the exit country',
      href: '/docs/api/parameters/proxy/location',
      microlink: `${PROXY_LOCATION_COUNTRIES} countries`,
      scraperapi: 'US and EU until $299',
      note: `Microlink proxy.location takes any of ${PROXY_LOCATION_COUNTRIES} ISO country codes with any API key, the free one included. ScraperAPI limits Hobby and Startup to the US and EU regions, with individual country codes from the Business plan up.`
    },
    {
      feature: 'Concurrency',
      href: '/docs/api/basics/rate-limit',
      microlink: 'No throttling on paid plans',
      scraperapi: '20 to 500 threads',
      note: `ScraperAPI sells concurrent threads per plan, 20 on Hobby up to 500 on Advanced. Microlink applies no throttling on paid plans, where parallel requests are bounded by the monthly quota; the free API key runs ${FREE_PLAN_CONCURRENT_REQUESTS} at a time.`
    },
    {
      feature: 'Page metadata',
      href: '/metadata',
      microlink: true,
      scraperapi: false,
      note: 'Title, description, author, date, logo, image and publisher, normalized for any URL. ScraperAPI returns the HTML, or parsed JSON on the domains it supports.'
    },
    {
      feature: 'PDF of the page',
      href: '/pdf',
      microlink: true,
      scraperapi: false,
      note: 'pdf: true on any Microlink request. ScraperAPI documents no PDF output.'
    },
    {
      feature: 'Screenshots',
      href: '/screenshot',
      microlink: true,
      scraperapi: '10 credits',
      note: 'One Microlink request returns the image. ScraperAPI documents screenshot capture under JavaScript rendering, priced at 10 credits.'
    },
    {
      feature: 'Markdown and text',
      href: '/markdown',
      microlink: true,
      scraperapi: true,
      note: 'ScraperAPI output_format takes markdown or text at no extra credit. Microlink converts the page, and also PDFs and office documents.'
    },
    {
      feature: 'Structured extraction',
      href: '/features/scraping',
      microlink: 'Any site',
      scraperapi: 'Named domains',
      note: 'Microlink data rules target any site with selector, selectorAll, regex and ordered fallbacks. ScraperAPI parses a fixed list of retail and search domains, or a parser you train.'
    },
    {
      feature: 'Lighthouse and technology detection',
      href: '/insights',
      microlink: true,
      scraperapi: false,
      note: 'A Lighthouse report and the detected stack for any URL.'
    },
    {
      feature: 'Page interaction',
      href: '/features/automation',
      microlink: true,
      scraperapi: true,
      note: 'click, scroll and waitForSelector on Microlink; the rendering instruction set on ScraperAPI.'
    },
    {
      feature: 'Bring your own proxy',
      href: '/docs/api/parameters/proxy/url',
      microlink: true,
      scraperapi: 'Not documented',
      note: 'Microlink takes a proxy server URL so a pool you already pay for is used. ScraperAPI documents its own pools and its own proxy port.'
    },
    {
      feature: 'MCP server',
      href: '/integrations',
      microlink: true,
      scraperapi: true
    },
    {
      feature: 'Free tier',
      href: '/pricing',
      microlink: `${FREE_PLAN_REQUESTS_PER_DAY}/day`,
      scraperapi: '1,000/month',
      note: `The free Microlink API key renews ${FREE_PLAN_REQUESTS_PER_DAY} requests every day with no card and no expiry, and the same ${KEYLESS_REQUESTS_PER_DAY} a day need no key at all. ScraperAPI starts with a 7-day trial of 5,000 credits, then a free plan of 1,000 credits a month.`
    },
    {
      feature: 'Asynchronous jobs',
      href: '/docs/api/parameters/detach',
      microlink: true,
      scraperapi: true,
      note: 'ScraperAPI takes up to 50,000 URLs per batch job and retries for up to 24 hours, returning results from a status URL or a webhook. Microlink runs one URL per job and returns the result to a repeated request or a webhook.'
    },
    {
      feature: 'Sticky sessions',
      microlink: false,
      scraperapi: true,
      note: 'ScraperAPI session_number keeps consecutive requests on one IP, expiring 15 minutes after the last use. Microlink has no session parameter.'
    },
    {
      feature: 'Parsers for retail domains',
      microlink: false,
      scraperapi: true,
      note: 'Structured endpoints for Amazon, Walmart, eBay, Home Depot and more, in JSON or CSV.'
    }
  ],
  note: 'Last verified: October 2026. Check each product’s docs for the latest.'
}

export const HONESTY = {
  title: (
    <>
      When <GradientText>ScraperAPI</GradientText> is the better pick.
    </>
  ),
  caption:
    'A comparison page that only flatters the vendor writing it is worth nothing. Five cases where the answer is ScraperAPI.',
  items: [
    {
      title: 'Batches of up to 50,000 URLs',
      description:
        'The Async API takes up to 50,000 URLs in one batch, keeps retrying each page for up to 24 hours, and delivers results through a status URL or a webhook. Microlink runs one URL per background job and tries it up to 3 times, so the URL list and any longer retrying are yours to build.'
    },
    {
      title: 'Parsers somebody else maintains',
      description:
        'Structured endpoints return clean JSON or CSV for Amazon, Walmart, eBay, Home Depot and other named domains, and an AI parser can be trained for the rest. Microlink extraction is declarative CSS and regex, precise and repeatable, but you write the selector and you fix it when the markup moves.'
    },
    {
      title: 'A concurrency number in writing',
      description:
        'Every plan states concurrent threads, from 20 on Hobby to 500 on Advanced and higher on Enterprise. Microlink applies no throttling on paid plans, which is better in practice and worse on paper: there is no published figure to size a worker pool against.'
    },
    {
      title: 'The lower bill on small jobs',
      description: `A flat request with no flags is 1 credit, so the $49 plan works out at $0.49 per 1,000 pages. Microlink ${
        STANDARD_PLAN.name
      }, the plan that covers the same ${STANDARD_PAGES_LABEL}, is $${pricePerThousand(
        STANDARD_PLAN,
        'USD'
      )}. Rendering at 10 credits brings ScraperAPI to $4.90, still under the $${pricePerThousand(
        RENDERED_PLAN,
        'USD'
      )} of Microlink ${
        RENDERED_PLAN.name
      }. If HTML is all you need, ScraperAPI is cheaper per page.`
    },
    {
      title: 'Volume past the self-serve ceiling',
      description: `Published plans run to 21,500,000 credits a month at $1,975, with Enterprise above that. Microlink self-serve tops out at ${TOP_VOLUME} requests a month, so anything larger is a conversation rather than a checkout.`
    }
  ]
}

export const PRICING_CAPTION = (
  <Text>
    One request counted whether the call renders, proxies, or lands on a domain
    somebody else charges 30 credits for, and a{' '}
    <Link href='/features/ttl'>cache hit</Link> not counted at all. Start on the
    free API key and move to a paid plan when the daily ceiling gets in the way.
  </Text>
)

export const CTA = {
  caption:
    'Point one request at the URL you are scraping today and compare the response with the one you get back now.',
  cta: 'alternative-scraperapi:footer-cta',
  links: [
    { href: '/docs/guides/data-extraction', label: 'Read the extraction guide' }
  ]
}

export const FAQ_CAPTION =
  'What changes, what does not, and what a migration actually involves.'

export const FAQ_ITEMS = [
  {
    question: 'Is Microlink a drop-in replacement for ScraperAPI?',
    text: 'No, the request shape is different. ScraperAPI takes an api_key and a url plus flags such as render, premium and ultra_premium; Microlink takes a url plus the products you want back, such as a data block, a screenshot or a pdf. Most migrations are a single call site: the target URL stays the same, render becomes the default behaviour, premium becomes proxy, country_code becomes proxy.location, and output_format becomes a data rule.',
    answer: (
      <div>
        No, the request shape is different. ScraperAPI takes an{' '}
        <code>api_key</code> and a url plus flags such as <code>render</code>,{' '}
        <code>premium</code> and <code>ultra_premium</code>; Microlink takes a{' '}
        <Link href='/docs/api/parameters/url'>url</Link> plus the products you
        want back, such as a <Link href='/docs/api/parameters/data'>data</Link>{' '}
        block, a <Link href='/docs/api/parameters/screenshot'>screenshot</Link>{' '}
        or a <Link href='/docs/api/parameters/pdf'>pdf</Link>. Most migrations
        are a single call site: the target URL stays the same,{' '}
        <code>render</code> becomes the default behaviour, <code>premium</code>{' '}
        becomes <Link href='/docs/api/parameters/proxy'>proxy</Link>,{' '}
        <code>country_code</code> becomes{' '}
        <Link href='/docs/api/parameters/proxy/location'>proxy.location</Link>,
        and <code>output_format</code> becomes a data rule.
      </div>
    )
  },
  {
    question: 'How do credits compare to requests?',
    text: `A ScraperAPI credit is not a page. A flat fetch is 1 credit, an Amazon, Walmart or eBay page is 5, a Google or Bing page is 25, a LinkedIn page is 30, rendering is 10, an anti-bot bypass is 10, and an ultra premium proxy with rendering is 75. Microlink charges one request per API call whatever the call does, so the number on the plan is the number of pages. Compare by pages, not by the headline credit figure: for the pages the $49 plan buys at 1 to 30 credits each, the Microlink plan that covers them costs more. At 75 credits that plan buys ${ULTRA_PREMIUM_PAGES_LABEL} pages, and ${planOffer(
      ULTRA_PREMIUM_PLAN
    )} covers them.`,
    answer: (
      <div>
        A credit is not a page. On{' '}
        <Link href={SCRAPERAPI_CREDITS}>ScraperAPI</Link> a flat fetch is 1
        credit, an Amazon, Walmart or eBay page is 5, a Google or Bing page is
        25, a LinkedIn page is 30, rendering is 10, an anti-bot bypass is 10,
        and an ultra premium proxy with rendering is 75. Microlink charges one
        request per API call whatever the call does, so the number on the{' '}
        <Link href='/pricing'>plan</Link> is the number of pages. Compare by
        pages, not by the headline credit figure: for the pages the $49 plan
        buys at 1 to 30 credits each, the Microlink plan that covers them costs
        more. At 75 credits that plan buys {ULTRA_PREMIUM_PAGES_LABEL} pages,
        and {planOffer(ULTRA_PREMIUM_PLAN)} covers them.
      </div>
    )
  },
  {
    question: 'Does the target domain change what a Microlink request costs?',
    text: 'No. One API call is one request on every host, so pointing the same code at a retail product page, a search engine or a social profile costs what any other page costs. ScraperAPI publishes a credit multiplier per domain category, which is why the same loop can cost 1 credit or 30 depending on where it points.'
  },
  {
    question: 'Can I pick the country a request comes from?',
    text: `Yes. proxy.location takes any of ${PROXY_LOCATION_COUNTRIES} ISO country codes and works with any API key, the free one included, and proxy.url routes through a proxy server you supply instead. ScraperAPI limits Hobby and Startup to the US and EU regions, with individual country codes from the Business plan at $299 up.`,
    answer: (
      <div>
        Yes.{' '}
        <Link href='/docs/api/parameters/proxy/location'>proxy.location</Link>{' '}
        takes any of {PROXY_LOCATION_COUNTRIES} ISO country codes and works with
        any API key, the free one included, and{' '}
        <Link href='/docs/api/parameters/proxy/url'>proxy.url</Link> routes
        through a proxy server you supply instead. ScraperAPI limits Hobby and
        Startup to the US and EU regions, with individual country codes from{' '}
        <Link href={SCRAPERAPI_GEO}>the Business plan</Link> at $299 up.
      </div>
    )
  },
  {
    question: 'Do cached responses still cost a request?',
    text: 'No. A response served from cache inside its ttl window does not count against your usage: no browser boots, and the stored response returns from the edge in milliseconds. Set ttl anywhere from 1 minute to 31 days to decide how often a URL is fetched again. ScraperAPI caching applies only to requests carrying ultra_premium and serves values no older than 10 minutes.',
    answer: (
      <div>
        No. A response served from cache inside its{' '}
        <Link href='/docs/api/parameters/ttl'>ttl</Link> window does not count
        against your usage: no browser boots, and the stored response returns
        from the edge in milliseconds. Set <code>ttl</code> anywhere from 1
        minute to 31 days to decide how often a URL is fetched again.{' '}
        <Link href={SCRAPERAPI_CACHE}>ScraperAPI caching</Link> applies only to
        requests carrying <code>ultra_premium</code> and serves values no older
        than 10 minutes. See <Link href='/features/ttl'>caching</Link>.
      </div>
    )
  },
  {
    question: 'Is there a concurrency limit to plan around?',
    text: 'The two APIs answer this differently. ScraperAPI sells concurrency as a plan attribute, from 20 threads on Hobby to 500 on Advanced, so a pool of workers is sized against that figure. Microlink applies no throttling on paid plans and does not sell parallelism as a tier, so throughput is bounded by the monthly quota rather than bought up, but there is no contractual number to design against either.'
  },
  {
    question: 'What happens to a request that fails?',
    text: 'Microlink retries internal browser errors with exponential backoff, twice by default, inside the same call. With detach, the request runs in the background and is tried up to 3 times. A page that keeps failing comes back as an error for your code to handle. ScraperAPI bills successful responses, 200 and 404 included, plus any request the client cancels before 70 seconds, and its Async API keeps retrying a job in the background for up to 24 hours.',
    answer: (
      <div>
        Microlink retries internal browser errors with exponential backoff,{' '}
        <Link href='/docs/api/parameters/retry'>twice by default</Link>, inside
        the same call. With{' '}
        <Link href='/docs/api/parameters/detach'>detach</Link>, the request runs
        in the background and is tried up to 3 times. A page that keeps failing
        comes back as an <Link href='/docs/api/basics/error-codes'>error</Link>{' '}
        for your code to handle. ScraperAPI bills successful responses, 200 and
        404 included, plus any request the client cancels before 70 seconds, and
        its <Link href={SCRAPERAPI_ASYNC}>Async API</Link> keeps retrying a job
        in the background for up to 24 hours.
      </div>
    )
  },
  {
    question: 'What does the free tier include?',
    text: `A free API key with ${FREE_PLAN_REQUESTS_PER_DAY} requests per day, no credit card. Screenshot, PDF, metadata, markdown, search, insights and the SDK are included, along with the edge cache, proxy and adblock. Unauthenticated calls get the same ${KEYLESS_REQUESTS_PER_DAY} a day with no signup at all. ScraperAPI starts with a 7-day trial of 5,000 credits, then a free plan of 1,000 credits a month.`
  }
]

export const STRUCTURED = alternativeStructured({
  slug: 'scraperapi',
  name: META.title,
  description: META.description,
  currency: 'EUR',
  webApi: {},
  faqItems: FAQ_ITEMS
})
