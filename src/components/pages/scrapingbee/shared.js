import React from 'react'

import { Link } from 'components/elements/Link'
import Text from 'components/elements/Text'

import {
  GradientText,
  alternativeStructured
} from 'components/patterns/ProductStory'
import { FREE_PLAN_REQUESTS_PER_DAY } from 'helpers/free-tier'
import { SLA_STAT } from 'components/patterns/ProductStory/sla-stat'
import { PROXY_LOCATION_COUNTRIES } from 'helpers/proxy-locations'
import {
  DEFAULT_PLAN,
  PAID_CONCURRENCY,
  planForVolume
} from 'helpers/pro-plans'
import { CACHE_TTL_RANGE } from 'helpers/plan-timeouts'
import { formatNumber, pluralize } from 'helpers/format-number'
import { humanList } from 'helpers/human-list'

export const ENTRY_PLAN = {
  name: 'Hobby',
  monthlyPrice: 19,
  credits: 100000,
  concurrency: 25
}

export const CREDIT_COSTS = {
  static: 1,
  rendered: 5,
  premium: 10,
  premiumRendered: 25,
  stealth: 75
}

const AI_EXTRACTION_CREDITS = 5

const TOP_STANDARD_PLAN = { name: 'Business+', concurrency: 400 }

const ENTERPRISE = {
  concurrency: 900,
  creditsInMillions: [14, 24, 41, 69, 120]
}

const TRIAL = { credits: 1000, days: 14 }

const entryPages = cost => formatNumber(Math.floor(ENTRY_PLAN.credits / cost))

const ENTRY_CREDITS = formatNumber(ENTRY_PLAN.credits)

const CREDIT_SPREAD = CREDIT_COSTS.stealth / CREDIT_COSTS.static

const MICROLINK_MATCHING_PLAN = planForVolume(ENTRY_PLAN.credits)

const creditRow = (config, cost) => ({
  config,
  credits: pluralize(cost, 'credit'),
  pages: `${entryPages(cost)} pages`
})

export const META = {
  title: 'ScrapingBee Alternative You Can Forecast',
  description: `A ScrapingBee alternative where one API call is one request, so plan size is page count. No ${CREDIT_COSTS.static}-to-${CREDIT_COSTS.stealth} credit multipliers to model before you can budget.`
}

export const HERO = {
  competitor: 'ScrapingBee',
  tagline: 'you can forecast',
  description: `On ScrapingBee, ${ENTRY_CREDITS} credits buys ${entryPages(
    CREDIT_COSTS.static
  )} pages or ${entryPages(
    CREDIT_COSTS.stealth
  )}, depending on the flags. Microlink counts one request per call, so the number on the plan is the page count.`,
  cta: 'alternative-scrapingbee:hero',
  ctaLabel: 'Get your free API key',
  secondaryHref: '/docs/guides',
  secondaryLabel: 'Read the guides',
  mqlCode: {
    url: 'https://stripe.dev/blog/payment-api-design',
    screenshot: true,
    data: { markdown: { attr: 'markdown' } }
  }
}

export const TIMINGS = {
  title: 'Send the URL',
  subtitle: 'Get every format back',
  stats: [
    { healthcheckKey: 'screenshot', label: 'P95 screenshot' },
    { healthcheckKey: 'meta', label: 'P95 metadata' },
    SLA_STAT
  ]
}

export const COMPARISON = {
  title: (
    <>
      <GradientText>Feature by feature</GradientText>, side by side.
    </>
  ),
  caption: (
    <>
      Both APIs render pages in a real browser and return HTML, markdown,
      screenshots and extracted fields. The differences are what a request
      costs, what else comes back with it, and what is on by default. Every
      ScrapingBee row is taken from their{' '}
      <Link href='https://www.scrapingbee.com/documentation/'>
        documentation
      </Link>
      ,{' '}
      <Link href='https://help.scrapingbee.com/en/category/api-hoss7h/'>
        knowledge base
      </Link>{' '}
      and <Link href='https://www.scrapingbee.com/pricing/'>pricing page</Link>,
      including the last two, where ScrapingBee has capabilities Microlink does
      not.
    </>
  ),
  columns: ['Microlink', 'ScrapingBee'],
  rows: [
    {
      feature: 'Billing unit',
      href: '/pricing',
      microlink: '1 request',
      scrapingbee: `${CREDIT_COSTS.static}–${CREDIT_COSTS.stealth} credits`,
      note: `ScrapingBee: ${pluralize(CREDIT_COSTS.static, 'credit')} static, ${
        CREDIT_COSTS.rendered
      } rendered, ${CREDIT_COSTS.premium}–${
        CREDIT_COSTS.premiumRendered
      } premium proxy, ${
        CREDIT_COSTS.stealth
      } stealth, and AI extraction adds ${AI_EXTRACTION_CREDITS}. A Microlink request costs the same whatever it carries.`
    },
    {
      feature: 'Response caching',
      href: '/features/ttl',
      microlink: true,
      scrapingbee: false,
      note: `TTL from ${CACHE_TTL_RANGE} and cache hits are free. ScrapingBee states it does not cache requests at all.`
    },
    {
      feature: 'Ads, trackers and cookie banners',
      href: '/features/adblock',
      microlink: true,
      scrapingbee: 'Opt-in',
      note: 'adblock defaults to true on Microlink; block_ads defaults to false on ScrapingBee.'
    },
    {
      feature: 'Page metadata',
      href: '/metadata',
      microlink: true,
      scrapingbee: false,
      note: 'Title, description, author, date, logo, image and publisher, normalized. ScrapingBee has no page metadata product. Reach the meta tags with extract_rules.'
    },
    {
      feature: 'PDF of the page',
      href: '/pdf',
      microlink: true,
      scrapingbee: false,
      note: 'pdf: true on any Microlink request. No PDF output parameter is documented for ScrapingBee.'
    },
    {
      feature: 'Lighthouse and technology detection',
      href: '/insights',
      microlink: true,
      scrapingbee: false,
      note: 'Lighthouse report and detected stack for any URL.'
    },
    {
      feature: 'Markdown',
      href: '/markdown',
      microlink: true,
      scrapingbee: true,
      note: 'Microlink converts any URL, PDF or office document; ScrapingBee returns return_page_markdown for the page.'
    },
    {
      feature: 'Screenshots',
      href: '/screenshot',
      microlink: true,
      scrapingbee: true
    },
    {
      feature: 'Structured extraction',
      href: '/scraping',
      microlink: true,
      scrapingbee: true,
      note: 'Declarative CSS and regex rules on Microlink; CSS rules plus AI-described rules on ScrapingBee.'
    },
    {
      feature: 'Page interaction',
      href: '/features/automation',
      microlink: true,
      scrapingbee: true
    },
    {
      feature: 'Proxy for hard targets',
      href: '/features/proxy',
      microlink: true,
      scrapingbee: true,
      note: 'With any Microlink API key, blocked page HTML can be retried through proxy tiers up to residential IPs; ScrapingBee prices premium and stealth proxies per credit tier.'
    },
    {
      feature: 'MCP server',
      href: '/integrations',
      microlink: true,
      scrapingbee: true
    },
    {
      feature: 'Search results',
      href: '/search',
      microlink: true,
      scrapingbee: true,
      note: 'Microlink Search comes with every API key, free one included; included on every ScrapingBee plan.'
    },
    {
      feature: 'Pick the exit country',
      href: '/docs/api/parameters/proxy/location',
      microlink: `${PROXY_LOCATION_COUNTRIES} countries`,
      scrapingbee: 'All plans',
      note: `Microlink proxy.location takes any of ${PROXY_LOCATION_COUNTRIES} ISO country codes with any API key, the free one included. ScrapingBee includes country_code on every plan, trial included.`
    },
    {
      feature: 'Free tier',
      href: '/pricing',
      microlink: `${FREE_PLAN_REQUESTS_PER_DAY}/day`,
      scrapingbee: `${formatNumber(TRIAL.credits)} once`,
      note: `The free Microlink API key renews ${FREE_PLAN_REQUESTS_PER_DAY} requests every day with no card and no expiry; ScrapingBee gives a one-time trial of ${formatNumber(
        TRIAL.credits
      )} credits, valid for ${TRIAL.days} days.`
    },
    {
      feature: 'Sticky sessions',
      microlink: false,
      scrapingbee: true,
      note: 'ScrapingBee session_id keeps consecutive requests on one IP.'
    },
    {
      feature: 'Dedicated retail scrapers',
      microlink: false,
      scrapingbee: true,
      note: 'ScrapingBee includes its Amazon and Walmart APIs on every plan.'
    }
  ],
  note: 'Last verified: January 2027. Check each product’s docs for the latest.'
}

export const BILLING = {
  title: (
    <>
      The same plan, a <GradientText>{CREDIT_SPREAD}× spread</GradientText>.
    </>
  ),
  caption: `ScrapingBee publishes a multiplier per option, so the entry ${
    ENTRY_PLAN.name
  } plan is worth anywhere from ${entryPages(
    CREDIT_COSTS.static
  )} pages to ${entryPages(
    CREDIT_COSTS.stealth
  )} (decided by flags set per request, not by the plan you bought).`,
  columns: ['Configuration', 'Cost each', `What ${ENTRY_CREDITS} buys`],
  rows: [
    creditRow('Static page, no rendering', CREDIT_COSTS.static),
    creditRow('Rendered page', CREDIT_COSTS.rendered),
    creditRow('Premium proxy, no rendering', CREDIT_COSTS.premium),
    creditRow('Premium proxy, rendered', CREDIT_COSTS.premiumRendered),
    creditRow('Stealth proxy', CREDIT_COSTS.stealth),
    {
      config: 'Microlink (any of the above)',
      credits: '1 request',
      pages: `${ENTRY_CREDITS} pages`
    }
  ],
  footnote: (
    <>
      Multipliers and the {ENTRY_CREDITS}-credit {ENTRY_PLAN.name} plan are
      ScrapingBee&#39;s own, published in their{' '}
      <Link href='https://www.scrapingbee.com/documentation/'>
        documentation
      </Link>{' '}
      and <Link href='https://www.scrapingbee.com/pricing/'>pricing</Link>; the
      third column is that arithmetic. ScrapingBee also ships an auto mode that
      tries the cheapest configuration first and bills nothing for an attempt
      that fails, which narrows this spread when it works. Microlink has no
      multiplier to narrow: a rendered page and a proxied page are each one
      request against the plan you pick on <Link href='/pricing'>pricing</Link>,
      proxy resolution is included with any API key, and a{' '}
      <Link href='/features/ttl'>cache hit</Link> costs nothing at all. Price is
      another matter: covering {ENTRY_CREDITS} requests on Microlink takes the{' '}
      {MICROLINK_MATCHING_PLAN.name} plan at $
      {MICROLINK_MATCHING_PLAN.monthlyPrice.USD} a month, against $
      {ENTRY_PLAN.monthlyPrice} for ScrapingBee {ENTRY_PLAN.name}.
    </>
  )
}

export const HONESTY = {
  title: (
    <>
      When <GradientText>ScrapingBee</GradientText> is the better pick.
    </>
  ),
  caption:
    'A comparison page that only flatters the vendor writing it is worth nothing. Five cases where the answer is ScrapingBee.',
  items: [
    {
      title: 'More concurrency',
      description: `ScrapingBee allows from ${ENTRY_PLAN.concurrency} parallel requests on ${ENTRY_PLAN.name} up to ${TOP_STANDARD_PLAN.concurrency} on ${TOP_STANDARD_PLAN.name}, and up to ${ENTERPRISE.concurrency} on Enterprise plans. Microlink runs ${PAID_CONCURRENCY}. If you need hundreds of workers at once, ScrapingBee is the one.`
    },
    {
      title: 'A mode that prices itself',
      description:
        'Auto mode tries the cheapest configuration that works and only bills the attempt that succeeds, and max_cost caps what an auto mode request may spend. It is a real answer to the credit spread above, and Microlink has no equivalent because it has no spread to manage.'
    },
    {
      title: 'A dedicated stealth tier',
      description:
        'Stealth proxies are a separate, explicitly priced product for the hardest targets. Microlink resolves proxies automatically and does not sell an escalation tier above that.'
    },
    {
      title: 'Extraction described in prose',
      description: `ai_query and ai_extract_rules let you ask for a field in plain language, for ${AI_EXTRACTION_CREDITS} extra credits. Microlink extraction is declarative CSS and regex rules: precise and repeatable, but you write the selector.`
    },
    {
      title: 'Very high scraping volume',
      description: `Published Enterprise plans come in ${humanList(
        ENTERPRISE.creditsInMillions
      )} million credits a month. If crawling breadth is the whole job, and metadata, PDF and insights are not, that ceiling matters more than format breadth.`
    }
  ]
}

export const PRICING_CAPTION = (
  <Text>
    One request counted whether the call renders or proxies, and a{' '}
    <Link href='/features/ttl'>cache hit</Link> not counted at all. There is no
    multiplier to budget around. Start on the free API key and move to a paid
    plan when the daily ceiling gets in the way.
  </Text>
)

export const CTA = {
  caption:
    'Point a request at the URL you are scraping today and compare the response with the one you get back now.',
  cta: 'alternative-scrapingbee:footer-cta',
  links: [{ href: '/docs/guides', label: 'Read the guides' }]
}

export const FAQ_CAPTION =
  'What changes, what does not, and what a migration actually involves.'

export const FAQ_ITEMS = [
  {
    question: 'Is Microlink a drop-in replacement for ScrapingBee?',
    answer: (
      <div>
        No. The request shape is different. ScrapingBee takes a url plus flags
        such as <code>render_js</code> and <code>premium_proxy</code>; Microlink
        takes a <Link href='/docs/api/parameters/url'>url</Link> plus the
        products you want back, such as{' '}
        <Link href='/docs/api/parameters/screenshot'>screenshot</Link>,{' '}
        <Link href='/docs/api/parameters/pdf'>pdf</Link> or a{' '}
        <Link href='/docs/api/parameters/data'>data</Link> block. Most
        migrations are a single call site: the target URL stays the same,{' '}
        <code>render_js</code> becomes the default behaviour,{' '}
        <code>premium_proxy</code> becomes{' '}
        <Link href='/docs/api/parameters/proxy'>proxy</Link>, and{' '}
        <code>js_scenario</code> becomes{' '}
        <Link href='/docs/api/parameters/click'>click</Link>,{' '}
        <Link href='/docs/api/parameters/scroll'>scroll</Link> and{' '}
        <Link href='/docs/api/parameters/waitForSelector'>waitForSelector</Link>
        .
      </div>
    )
  },
  {
    question: 'How do credits compare to requests?',
    text: `ScrapingBee charges ${pluralize(
      CREDIT_COSTS.static,
      'credit'
    )} for a static fetch with rendering off, ${
      CREDIT_COSTS.rendered
    } for a rendered page, ${CREDIT_COSTS.premium} or ${
      CREDIT_COSTS.premiumRendered
    } for a premium proxy depending on whether the page renders, and ${
      CREDIT_COSTS.stealth
    } for a stealth proxy. Microlink charges one request per API call regardless of what the call does, so the number on your plan is the number of pages you can fetch. Compare plans by pages, not by the headline credit figure. At $${
      ENTRY_PLAN.monthlyPrice
    } a month, ScrapingBee ${ENTRY_PLAN.name} buys ${entryPages(
      CREDIT_COSTS.rendered
    )} rendered pages, or ${entryPages(
      CREDIT_COSTS.premiumRendered
    )} rendered through a premium proxy, while Microlink ${
      DEFAULT_PLAN.name
    } at $${DEFAULT_PLAN.monthlyPrice.USD} a month covers ${
      DEFAULT_PLAN.reqsPerMonth
    } requests. Microlink buys more pages at that price only against the stealth proxy, where ScrapingBee gets ${entryPages(
      CREDIT_COSTS.stealth
    )}.`
  },
  {
    question: 'Does Microlink render JavaScript?',
    answer: (
      <div>
        Yes. Requests run in a real browser, so single-page apps return the
        content a visitor would see. The{' '}
        <Link href='/docs/api/parameters/prerender'>prerender</Link> parameter
        defaults to <code>auto</code>, which decides per URL whether a browser
        is needed or a plain HTTP fetch already returns the content (the fast
        path when the page does not need a browser).
      </div>
    )
  },
  {
    question: 'Can I bring my own proxy?',
    answer: (
      <div>
        Yes. Pass your own proxy server as{' '}
        <Link href='/docs/api/parameters/proxy/url'>proxy.url</Link> with any
        API key, the free one included. If page HTML is still blocked, Microlink
        may retry it through its managed proxy. The <code>x-fetch-mode</code>{' '}
        response header shows how the HTML was fetched, not how a screenshot or
        PDF was routed. See <Link href='/features/proxy'>proxy resolution</Link>
        .
      </div>
    )
  },
  {
    question: 'What does the free tier include?',
    text: `A free API key with ${FREE_PLAN_REQUESTS_PER_DAY}\u00a0requests per day, no credit card. Screenshot, PDF, metadata, markdown, search, insights and the SDK are all included, along with the global edge cache, proxy and adblock. The allowance renews daily, so an evaluation picks up again the next morning.`
  },
  {
    question: 'Do cached responses still cost a request?',
    answer: (
      <div>
        No. A response served from cache inside its{' '}
        <Link href='/docs/api/parameters/ttl'>ttl</Link> window does not count
        against your usage: no browser boots, and the stored response returns
        from the edge in milliseconds. Set <code>ttl</code> anywhere from{' '}
        {CACHE_TTL_RANGE} to decide how often a URL is fetched again.
        ScrapingBee states that it does not cache requests at all, so the same
        URL scraped twice is billed twice. See{' '}
        <Link href='/features/ttl'>caching</Link>.
      </div>
    )
  },
  {
    question: 'Does Microlink support geotargeting like country_code?',
    answer: (
      <div>
        Yes.{' '}
        <Link href='/docs/api/parameters/proxy/location'>proxy.location</Link>{' '}
        takes any of {PROXY_LOCATION_COUNTRIES} ISO country codes with any API
        key, the free one included, so <code>country_code</code> maps to it one
        to one, and <Link href='/docs/api/parameters/proxy/url'>proxy.url</Link>{' '}
        routes through a proxy server you supply instead. ScrapingBee includes{' '}
        <code>country_code</code> on every plan.
      </div>
    )
  },
  {
    question: 'Is there a concurrency limit to plan around?',
    text: `Both set concurrency by plan. ScrapingBee goes from ${ENTRY_PLAN.concurrency} parallel requests on ${ENTRY_PLAN.name} to ${TOP_STANDARD_PLAN.concurrency} on ${TOP_STANDARD_PLAN.name}, and up to ${ENTERPRISE.concurrency} on Enterprise plans. Microlink runs ${PAID_CONCURRENCY}, with no per-minute rate limit.`
  }
]

export const STRUCTURED = alternativeStructured({
  slug: 'scrapingbee',
  name: META.title,
  description: META.description,
  webApi: {},
  faqItems: FAQ_ITEMS
})
