import React from 'react'

import { Link } from 'components/elements/Link'
import {
  GradientText,
  alternativeStructured,
  formatCheckedAt
} from 'components/patterns/ProductStory'
import { missing } from 'components/patterns/ProductStory/price-comparison'
import { FREE_PLAN_REQUESTS_PER_DAY } from 'helpers/free-tier'
import { formatNumber } from 'helpers/format-number'
import {
  LOWEST_RATE_USD,
  TOP_PLAN,
  planForVolume,
  PAID_CONCURRENCY,
  PAID_CONCURRENCY_SPAN
} from 'helpers/pro-plans'
import { AlternativePricingTitle } from 'components/patterns/ProductStory/alternative-section'

const DAYS_PER_MONTH = 30
const DAYS_PER_YEAR = 365
const CREDITS_PER_OVERAGE_BLOCK = 1000
const PAGES_PER_PRICE_UNIT = 1000

export const SCRAPE_CREDITS = 1
export const BRAND_CREDITS = 10
export const JSON_EXTRACTION_CREDITS = 5
export const ENRICH_PERSON_CREDITS = 20
export const BUNDLE_CREDITS = SCRAPE_CREDITS + BRAND_CREDITS

export const FREE_CREDITS_PER_MONTH = 1000
export const FREE_CONCURRENT_REQUESTS = 2
export const MAX_BATCH_URLS = 100000

const EXTRA_CREDITS_PRICE = 2

const STARTER_PLAN = {
  name: 'Starter',
  price: 30,
  credits: 20000,
  concurrency: 60
}
const PRO_PLAN = {
  name: 'Pro',
  price: 90,
  credits: 100000,
  concurrency: 100
}
const GROWTH_PLAN = {
  name: 'Growth',
  price: 350,
  credits: 500000,
  concurrency: 250
}
const SCALE_PLAN = {
  name: 'Scale',
  price: 650,
  credits: 1000000,
  concurrency: 400
}

const PAID_PLANS = [STARTER_PLAN, PRO_PLAN, GROWTH_PLAN, SCALE_PLAN]

const monthlyCost = (plan, credits) =>
  plan.price +
  Math.ceil(Math.max(0, credits - plan.credits) / CREDITS_PER_OVERAGE_BLOCK) *
    EXTRA_CREDITS_PRICE

const cheapestPlanFor = credits =>
  PAID_PLANS.map(plan => ({ plan, cost: monthlyCost(plan, credits) })).reduce(
    (best, option) => (option.cost < best.cost ? option : best)
  )

const pricePerThousandPages = plan =>
  (plan.price / (plan.credits / PAGES_PER_PRICE_UNIT)).toFixed(2)

const formatDollars = amount => `$${formatNumber(Math.round(amount))}`

export const formatPlanCost = ({ plan, cost }) =>
  cost > plan.price
    ? `${plan.name} at ${formatDollars(
      plan.price
    )} plus overage, ${formatDollars(cost)}/month`
    : `${plan.name} at ${formatDollars(cost)}/month`

export const PLAN = planForVolume(STARTER_PLAN.credits)
const PLAN_PRICE = `$${PLAN.monthlyPrice.USD}`
const MICROLINK_VOLUME = PLAN.reqsPerMonthTotal
const VOLUME_LABEL = PLAN.reqsPerMonth
const NEXT_PLAN = planForVolume(MICROLINK_VOLUME + 1)
const NEXT_PLAN_PRICE = `$${NEXT_PLAN.monthlyPrice.USD}`
const PRO_VOLUME_PLAN = planForVolume(PRO_PLAN.credits)
const SCRAPE_ONLY = cheapestPlanFor(MICROLINK_VOLUME * SCRAPE_CREDITS)
const BUNDLE_VOLUME = MICROLINK_VOLUME * BUNDLE_CREDITS
const BUNDLE = cheapestPlanFor(BUNDLE_VOLUME)
export const bundleCost = urls => cheapestPlanFor(urls * BUNDLE_CREDITS).cost

const creditsFor = (plan, budget) =>
  plan.credits +
  Math.floor((budget - plan.price) / EXTRA_CREDITS_PRICE) *
    CREDITS_PER_OVERAGE_BLOCK

export const BUNDLE_BREAK_EVEN = Math.floor(
  Math.max(
    ...PAID_PLANS.filter(plan => plan.price <= NEXT_PLAN.monthlyPrice.USD).map(
      plan => creditsFor(plan, NEXT_PLAN.monthlyPrice.USD)
    )
  ) / BUNDLE_CREDITS
)
const FREE_REQUESTS_PER_MONTH = formatNumber(
  FREE_PLAN_REQUESTS_PER_DAY * DAYS_PER_MONTH
)
const FREE_REQUESTS_PER_YEAR = formatNumber(
  FREE_PLAN_REQUESTS_PER_DAY * DAYS_PER_YEAR
)

export const PRO_PER_THOUSAND = pricePerThousandPages(PRO_PLAN)
export const LOWEST_PER_THOUSAND = pricePerThousandPages(SCALE_PLAN)
export const PLAN_CONCURRENCY = {
  starter: STARTER_PLAN.concurrency,
  pro: PRO_PLAN.concurrency,
  scale: SCALE_PLAN.concurrency
}
export const FREE_CREDITS_LABEL = formatNumber(FREE_CREDITS_PER_MONTH)
export const MAX_BATCH_URLS_LABEL = formatNumber(MAX_BATCH_URLS)

const CHECKED_AT = '2026-12-19'

export const MICROLINK_CARD_FACTS = [
  'Metadata, logo, brand image, and palette in the standard\u00a0response',
  'Markdown and screenshot on the same\u00a0request'
]

export const MICROLINK_CARD_FOOTNOTE =
  'Proxy, headers and ttl on the free API\u00a0key.'

export const CONTEXT_DEV_CARD_FACTS = [
  `Scrape: ${SCRAPE_CREDITS}\u00a0credit for markdown, metadata, and\u00a0screenshot`,
  `Retrieve Brand: +${BRAND_CREDITS}\u00a0credits`,
  missing('Two API calls per\u00a0URL')
]

export const CONTEXT_DEV_CARD_FOOTNOTE = `Free: ${FREE_CREDITS_LABEL}\u00a0credits/month, ${FREE_CONCURRENT_REQUESTS}\u00a0concurrent requests.`
export const LAST_VERIFIED = formatCheckedAt(CHECKED_AT)

export const PRICE_COMPARISON = {
  title: (
    <AlternativePricingTitle
      lead='One request price.'
      highlight={'Every output\u00a0included.'}
    />
  ),
  caption: `Microlink\u00a0${
    PLAN.name
  } bills requests: ${VOLUME_LABEL} for ${PLAN_PRICE}\u00a0per\u00a0month. Context.dev\u00a0${
    STARTER_PLAN.name
  } bills credits: ${formatNumber(STARTER_PLAN.credits)} for $${
    STARTER_PLAN.price
  }\u00a0per\u00a0month, and each endpoint has its own credit\u00a0price.`,
  microlink: {
    plan: PLAN,
    cta: 'alternative-context-dev:pricing',
    secondaryHref: '/metadata',
    secondaryLabel: 'Explore the Metadata API',
    items: [
      'Markdown, metadata, logo, and screenshot in one\u00a0request',
      'Logo, brand image, and palette in the standard\u00a0response'
    ]
  },
  competitor: {
    name: `Context.dev ${STARTER_PLAN.name}`,
    price: STARTER_PLAN.price,
    quota: STARTER_PLAN.credits,
    unit: 'credits',
    items: [
      `Free plan: ${FREE_CREDITS_LABEL}\u00a0credits/month`,
      `$${EXTRA_CREDITS_PRICE} per ${formatNumber(
        CREDITS_PER_OVERAGE_BLOCK
      )} extra\u00a0credits`,
      `${STARTER_PLAN.concurrency} concurrent requests on this\u00a0tier`,
      `Scrape: ${SCRAPE_CREDITS}\u00a0credit for markdown, metadata, and\u00a0screenshot`,
      `Brand ${BRAND_CREDITS}, JSON ${JSON_EXTRACTION_CREDITS}, Enrich Person ${ENRICH_PERSON_CREDITS}\u00a0credits`,
      `${VOLUME_LABEL} URLs with brand data need ${formatNumber(
        BUNDLE_VOLUME
      )} credits: ${formatPlanCost(BUNDLE)}`
    ],
    source: 'https://www.context.dev/pricing',
    checkedAt: CHECKED_AT
  },
  note: `For plain scraping Context.dev costs less: ${VOLUME_LABEL} pages take ${formatPlanCost(
    SCRAPE_ONLY
  )}, against ${PLAN_PRICE} on Microlink ${
    PLAN.name
  }. Brand data is a separate ${BRAND_CREDITS}\u2011credit call per URL there, and part of the same request on\u00a0Microlink.`
}

export const CTA = {
  caption:
    'Get the whole answer in one request. Metadata, logo, and brand image from any URL.',
  cta: 'alternative-context-dev:footer-cta',
  links: [
    { href: '/metadata', label: 'Explore the Metadata API' },
    { href: '/docs/guides/metadata', label: 'Read the metadata guide' }
  ]
}

export const FAQ_CAPTION =
  'Credits, brand data, free tiers, and migration, priced from Context.dev’s public plans.'

export const FAQ_ITEMS = [
  {
    question:
      'Is there a Context.dev alternative that returns brand data in one request?',
    text: `Yes. The standard response for any URL includes normalized metadata: title, description, publisher, logo, brand image, and color palette, at the price of one request. Add markdown or a screenshot to the same request and it still costs one request. On Context.dev, that bundle is a Scrape call plus a Retrieve Brand call, billed at ${SCRAPE_CREDITS} + ${BRAND_CREDITS} = ${BUNDLE_CREDITS} credits per\u00a0URL.`,
    answer: (
      <>
        <div>
          Yes. The standard response for any URL includes normalized{' '}
          <Link href='/metadata'>metadata</Link>: title, description, publisher,{' '}
          <Link href='/brand'>logo</Link>, brand image, and color palette, at
          the price of one&nbsp;request.
        </div>
        <div>
          Add markdown or a screenshot to the same request and it still costs
          one request. On Context.dev, that bundle is a Scrape call plus a
          Retrieve Brand call, billed at {SCRAPE_CREDITS} + {BRAND_CREDITS} ={' '}
          {BUNDLE_CREDITS} credits per&nbsp;URL.
        </div>
      </>
    )
  },
  {
    question: 'How does Microlink pricing compare to Context.dev credits?',
    text: `Context.dev prices a menu: a scrape is ${SCRAPE_CREDITS} credit (markdown, metadata, and a screenshot can share that call), JSON extraction is ${JSON_EXTRACTION_CREDITS}, Retrieve Brand ${BRAND_CREDITS}, Enrich Person ${ENRICH_PERSON_CREDITS}. Plans run from $${
      STARTER_PLAN.price
    }/month for ${formatNumber(STARTER_PLAN.credits)} credits to $${
      SCALE_PLAN.price
    }/month for ${formatNumber(
      SCALE_PLAN.credits
    )}, with extra credits at $${EXTRA_CREDITS_PRICE} per ${formatNumber(
      CREDITS_PER_OVERAGE_BLOCK
    )} and ${STARTER_PLAN.concurrency} to ${
      SCALE_PLAN.concurrency
    } concurrent requests depending on plan. Microlink prices requests: ${
      PLAN.name
    } is ${PLAN_PRICE}/month for ${VOLUME_LABEL} of them, whatever each one returns, with no per-minute rate limit on paid plans and cache hits free. Plain scraping costs less on Context.dev: at ${VOLUME_LABEL} scrape-only pages, its cheapest plan is ${formatPlanCost(
      SCRAPE_ONLY
    )} against ${PLAN_PRICE} on Microlink ${
      PLAN.name
    }. Once brand data joins each URL, each one costs ${BUNDLE_CREDITS} credits across two calls, ${formatNumber(
      BUNDLE_VOLUME
    )} credits per month: ${formatPlanCost(
      BUNDLE
    )} against the same ${PLAN_PRICE}. Above ${VOLUME_LABEL} requests Microlink moves to ${
      NEXT_PLAN.name
    } at ${NEXT_PLAN_PRICE}, so from there to ${formatNumber(
      BUNDLE_BREAK_EVEN
    )} URLs with brand data Context.dev costs less, and past that Microlink costs less\u00a0again.`
  },
  {
    question: 'Can Microlink extract logos and brand assets like Context.dev?',
    text: 'Yes. The metadata engine, Metascraper, has been extracting logos, brand images, and publisher data in the open for years, and the logo API adds detection with color palettes and sizing information. Need a hotlinkable asset? embed=logo.url turns the API URL into the logo itself. The response mimics the original resource’s headers and body, so it drops straight into an image\u00a0tag.',
    answer: (
      <>
        <div>
          Yes. The metadata engine,{' '}
          <Link href='https://github.com/microlinkhq/metascraper'>
            Metascraper
          </Link>
          , has been extracting logos, brand images, and publisher data in the
          open for years, and the <Link href='/brand'>brand&nbsp;API</Link> adds
          detection with color palettes and sizing&nbsp;information.
        </div>
        <div>
          Need a hotlinkable asset? <b>embed=logo.url</b> turns the API URL into
          the logo itself. The response mimics the original resource’s headers
          and body, so it drops straight into an image&nbsp;tag.
        </div>
      </>
    )
  },
  {
    question: 'Does Microlink return LLM-ready markdown like Context.dev?',
    text: 'Yes. Any URL (a web page, a PDF, or a docx, xlsx, or pptx document) converts to clean markdown with about 80% fewer tokens than raw HTML, via the API or the one-line shortcut endpoint markdown.microlink.io/{url}. Adblock ships enabled by default, so ads, trackers, and cookie banners are stripped before\u00a0conversion.',
    answer: (
      <>
        <div>
          Yes. Any URL (a web page, a PDF, or a docx, xlsx, or pptx document)
          converts to clean markdown with about 80% fewer tokens than raw HTML.
          See the{' '}
          <Link href='/docs/guides/content-conversion/url-to-markdown'>
            URL&nbsp;to&nbsp;markdown&nbsp;guide
          </Link>
          , or use the one&#8209;line shortcut
          endpoint&nbsp;markdown.microlink.io/{'{url}'}.
        </div>
        <div>
          <Link href='/docs/api/parameters/adblock'>Adblock</Link> ships enabled
          by default, so ads, trackers, and cookie banners are stripped before
          conversion.
        </div>
      </>
    )
  },
  {
    question: 'Which Context.dev features does Microlink not cover?',
    text: `The company-data layer: NAICS and SIC classification, ticker lookup, transaction and merchant-descriptor identification, email\u2011to\u2011company lookup, and people search and enrichment. Microlink extracts what a URL contains. It does not resolve corporate entities behind it. Multi-page crawling, page monitors, and ${MAX_BATCH_URLS_LABEL}-URL batch jobs are also Context.dev territory. If those are the core of your workload, it is a different\u00a0product.`
  },
  {
    question: 'Do free credits expire on Context.dev and Microlink?',
    text: `Neither free tier is one-time. Context.dev grants ${FREE_CREDITS_LABEL} credits every month, with ${FREE_CONCURRENT_REQUESTS} concurrent requests. Microlink’s free plan is ${FREE_PLAN_REQUESTS_PER_DAY} requests/day, renews daily, no credit card: about ${FREE_REQUESTS_PER_MONTH} per month, ${FREE_REQUESTS_PER_YEAR} per year, proxy included. Context.dev’s monthly grant is larger. Microlink’s daily reset means a busy afternoon never locks you out until next\u00a0month.`
  },
  {
    question: 'How do I migrate from Context.dev to Microlink?',
    text: 'Migration is mostly request rewriting: swap the Bearer header for x-api-key, turn a POST /web/scrape body (or the older GET /web/scrape/markdown?url= route) into ?url= plus data.markdown.attr=markdown, and delete the separate Retrieve Brand call. Metadata comes standard and screenshot is a parameter on the same\u00a0request.',
    answer: (
      <>
        <div>
          Migration is mostly request rewriting: swap the Bearer header for
          x&#8209;api&#8209;key, turn a <b>POST /web/scrape</b> body (or the
          older <b>GET /web/scrape/markdown?url=</b> route) into{' '}
          <b>?&#8288;url=</b> plus <b>data.markdown.attr=markdown</b>, and
          delete the separate Retrieve Brand call. Metadata comes standard and{' '}
          <b>screenshot</b> is a parameter on the same&nbsp;request.
        </div>
        <div>
          Start from the{' '}
          <Link href='/docs/guides/content-conversion/url-to-markdown'>
            markdown&nbsp;guide
          </Link>{' '}
          and the <Link href='/docs/guides/metadata'>metadata&nbsp;guide</Link>.
        </div>
      </>
    )
  },
  {
    question: 'Can I audit how Microlink extracts brand data?',
    text: 'Yes, the extraction rules are public code. Metascraper (the metadata and brand engine), MQL, and Browserless are MIT-licensed and developed in the open, used by thousands of projects beyond Microlink itself. Context.dev is a proprietary platform: its entity\u2011resolution logic is a black box you can only observe from\u00a0outside.'
  }
]

const LIVE_METADATA_TARGET = 'context.dev'

export const LIVE_METADATA_URL = `https://api.microlink.io/?url=${encodeURIComponent(
  `https://www.${LIVE_METADATA_TARGET}`
)}`

export const LIVE_METADATA_LABEL = `api.microlink.io?url=${LIVE_METADATA_TARGET}`

const COMPARISON_DATA = [
  {
    feature: 'URL to LLM\u2011ready markdown',
    microlink: true,
    contextdev: true
  },
  { feature: 'Metadata extraction', microlink: true, contextdev: true },
  {
    feature: 'Logo & brand image\u00a0extraction',
    microlink: true,
    contextdev: true,
    note: `Context.dev Retrieve Brand bills ${BRAND_CREDITS} credits; Microlink includes logo and brand image in the standard\u00a0response.`
  },
  {
    feature: 'Screenshot capture',
    microlink: true,
    contextdev: true,
    note: 'Context.dev returns the screenshot inside its Scrape call as an inline base64 image with no hosted URL; Microlink returns a CDN\u2011hosted URL at the flat request\u00a0price.'
  },
  {
    feature: 'Structured data\u00a0extraction',
    microlink: true,
    contextdev: true,
    note: `Context.dev JSON extraction bills ${JSON_EXTRACTION_CREDITS} credits per page; Microlink MQL selector rules run at the flat request\u00a0price.`
  },
  {
    feature: 'Built\u2011in rotating proxy and\u00a0antibot',
    microlink: true,
    contextdev: true,
    note: 'Context.dev includes it on every plan; Microlink includes it with every API key, the free one\u00a0included.'
  },
  {
    feature: 'Markdown + metadata + logo + screenshot in one\u00a0request',
    microlink: true,
    contextdev: false,
    note: `On Context.dev that bundle is a Scrape call plus a Retrieve Brand call: ${SCRAPE_CREDITS} + ${BRAND_CREDITS} = ${BUNDLE_CREDITS}\u00a0credits.`
  },
  {
    feature: 'Free tier that\u00a0renews',
    microlink: true,
    contextdev: true,
    note: `Microlink’s free plan is ${FREE_PLAN_REQUESTS_PER_DAY} requests/day, renews daily, no credit card. Context.dev renews ${FREE_CREDITS_LABEL} credits every month, with ${FREE_CONCURRENT_REQUESTS}\u00a0concurrent requests.`
  },
  {
    feature: 'Rate\u00a0limit',
    microlink: `${PAID_CONCURRENCY_SPAN}\u00a0concurrent`,
    contextdev: `${PLAN_CONCURRENCY.starter} to ${PLAN_CONCURRENCY.scale}\u00a0concurrent`,
    note: `Context.dev caps concurrent requests by plan: ${PLAN_CONCURRENCY.starter} on Starter, ${PLAN_CONCURRENCY.pro} on Pro, up to ${PLAN_CONCURRENCY.scale} on\u00a0Scale.`
  },
  {
    feature: 'PDF generation (URL →\u00a0PDF)',
    microlink: true,
    contextdev: false
  },
  {
    feature: 'Animated capture\u00a0(MP4)',
    microlink: true,
    contextdev: false
  },
  { feature: 'Browser chrome overlay', microlink: true, contextdev: false },
  {
    feature: 'Direct embed (no\u00a0backend)',
    microlink: true,
    contextdev: false
  },
  {
    feature: 'Link previews',
    note: (
      <>
        <Link href='/link-preview'>Link preview API</Link> returns the oEmbed
        iframe, card fields, and media in one&nbsp;call.
      </>
    ),
    microlink: true,
    contextdev: false
  },
  {
    feature: 'Open\u2011source core\u00a0(MIT)',
    microlink: true,
    contextdev: false
  },
  { feature: 'Multi\u2011page crawling', microlink: false, contextdev: true },
  {
    feature: 'Monitors / change\u00a0detection',
    microlink: false,
    contextdev: true
  },
  {
    feature: `Batch jobs (up to ${MAX_BATCH_URLS_LABEL}\u00a0URLs)`,
    microlink: false,
    contextdev: true
  },
  {
    feature: 'Company enrichment (NAICS/SIC, tickers,\u00a0people)',
    microlink: false,
    contextdev: true
  },
  {
    feature: 'Transaction / merchant\u00a0identification',
    microlink: false,
    contextdev: true
  }
]

const WHY_SWITCH_ITEMS = [
  {
    number: '01',
    title: 'One request, one flat\u00a0price',
    description: (
      <>
        On Context.dev, each answer has a price tag: a scrape{' '}
        <b>{SCRAPE_CREDITS}</b> credit, JSON extraction{' '}
        <b>{JSON_EXTRACTION_CREDITS}</b>, Retrieve Brand <b>{BRAND_CREDITS}</b>,
        Enrich Person {ENRICH_PERSON_CREDITS}. Microlink returns{' '}
        <b>
          metadata, logo, brand image, markdown, and a screenshot from the same
          request
        </b>{' '}
        at one request&nbsp;price.
      </>
    )
  },
  {
    number: '02',
    title: 'Logos and brand data in the default\u00a0response',
    description: (
      <>
        The metadata engine behind Microlink,{' '}
        <b>
          Metascraper, has been extracting logos, brand images, and publisher
          data in the open for years
        </b>
        , and the <Link href='/brand'>brand&nbsp;API</Link> adds detection with
        color palettes and sizing. Normalized brand fields come in the default
        response on every&nbsp;plan.
      </>
    )
  },
  {
    number: '03',
    title: 'A free tier that renews\u00a0daily',
    description: (
      <>
        Context.dev grants <b>{FREE_CREDITS_LABEL} free credits per month</b>,
        capped at {FREE_CONCURRENT_REQUESTS} concurrent&nbsp;requests: spend
        them early and you wait for next month. Microlink’s free plan is{' '}
        <b>{FREE_PLAN_REQUESTS_PER_DAY} requests/day</b>, renews daily, no
        credit card, with proxy, headers and&nbsp;ttl.
      </>
    )
  },
  {
    number: '04',
    title: 'Screenshots you can\u00a0embed',
    description: (
      <>
        Microlink screenshots cost the same flat request price and come back as{' '}
        <b>CDN&#8209;hosted URLs</b> you can embed directly, with{' '}
        <b>browser&#8209;frame overlays, device presets, and MP4 recordings</b>{' '}
        as parameters. Context.dev returns a screenshot as an inline base64
        image with no hosted URL: storing and serving it is your job.
      </>
    )
  },
  {
    number: '05',
    title: 'No per\u2011minute rate\u00a0limit',
    description: (
      <>
        Context.dev caps concurrent requests by the plan you pay for:{' '}
        <b>
          {PLAN_CONCURRENCY.starter} on Starter, {PLAN_CONCURRENCY.pro} on Pro,
          up to {PLAN_CONCURRENCY.scale} on Scale
        </b>
        . Microlink caps them too, {PAID_CONCURRENCY}, but sets{' '}
        <b>no per-minute rate limit on paid plans</b>.
      </>
    )
  },
  {
    number: '06',
    title: 'Open\u2011source core\u00a0(MIT)',
    description: (
      <>
        Context.dev’s entity resolution is proprietary. Microlink’s extraction
        stack (<b>Metascraper, MQL, Browserless</b>) is <b>MIT-licensed</b> and
        developed in public: read the rules that produce your brand data, fork
        them, or run them&nbsp;yourself.
      </>
    )
  }
]

const HONESTY_ITEMS = [
  {
    title: 'Company data beyond the\u00a0page',
    description:
      'NAICS and SIC classification, ticker lookup, merchant\u2011descriptor identification, email\u2011to\u2011company lookup, and people enrichment, on brand entities resolved across sources. Microlink extracts what a URL declares. It does not resolve the company behind\u00a0it.'
  },
  {
    title: 'Crawling, monitors, and batch\u00a0jobs',
    description: `Multi\u2011page crawls, page and sitemap monitors with signed webhooks, and batch jobs up to ${MAX_BATCH_URLS_LABEL} URLs cover pipeline shapes Microlink does not. Microlink runs one URL per call, in the background if you ask, and leaves the URL list to\u00a0you.`
  },
  {
    title: 'Cheaper per plain\u00a0page',
    description: `Context.dev ${PRO_PLAN.name} is $${
      PRO_PLAN.price
    } for ${formatNumber(
      PRO_PLAN.credits
    )} pages, markdown, metadata, and screenshot included: $${PRO_PER_THOUSAND} per 1,000. Microlink ${
      PRO_VOLUME_PLAN.name
    }, the plan for that volume, is $${
      PRO_VOLUME_PLAN.monthlyPrice.USD
    }. The largest self-serve tiers are $${LOWEST_PER_THOUSAND} per 1,000 there and ${LOWEST_RATE_USD} on Microlink ${
      TOP_PLAN.name
    }. For plain scraping, Context.dev is the cheaper line\u00a0item.`
  },
  {
    title: 'A bigger monthly free\u00a0grant',
    description: `Context.dev’s free tier renews ${FREE_CREDITS_LABEL} credits every month, more than Microlink’s ${FREE_PLAN_REQUESTS_PER_DAY} requests/day add up to. For one evaluation burst a month, that grant goes\u00a0further.`
  }
]

export const META = {
  title: 'Context.dev Alternative: Brand & Web Data in One Request',
  description: `Context.dev bills ${SCRAPE_CREDITS} credit per scrape and ${BRAND_CREDITS} for brand data. Microlink returns metadata, logo, palette, markdown, and screenshots in one flat-priced request.`
}

export const STRUCTURED = alternativeStructured({
  slug: 'context-dev',
  name: 'Context.dev Alternative: Brand & Web Data in One\u00a0Request',
  description: `Compare Microlink and Context.dev for brand and web data. Microlink returns metadata, logo, brand image, color palette, markdown, and screenshots from a single flat-priced request: no credit menu, a free plan of ${FREE_PLAN_REQUESTS_PER_DAY} requests/day that renews daily, and an MIT-licensed extraction\u00a0engine.`,
  faqItems: FAQ_ITEMS
})

export const WHY_SWITCH = {
  caption: <>The usual reasons teams move from Context.dev to Microlink.</>,
  items: WHY_SWITCH_ITEMS
}

export const COMPARISON = {
  caption: (
    <>
      Context.dev facts come from its public docs and pricing page, and the last
      five rows are where it does&nbsp;more.
    </>
  ),
  columns: ['Microlink', 'Context.dev'],
  rows: COMPARISON_DATA,
  competitorKey: 'contextdev',
  lastVerified: LAST_VERIFIED
}

export const HONESTY = {
  title: (
    <>
      When <GradientText>Context.dev</GradientText> is the better&nbsp;pick.
    </>
  ),
  caption:
    'Company data, crawling and batch jobs, a lower per\u2011page price for plain scraping, and a bigger monthly free\u00a0grant.',
  items: HONESTY_ITEMS
}
