import React from 'react'

import { Link } from 'components/elements/Link'
import {
  GradientText,
  alternativeStructured,
  formatCheckedAt
} from 'components/patterns/ProductStory'
import { FREE_PLAN_REQUESTS_PER_DAY } from 'helpers/free-tier'
import { formatNumber } from 'helpers/format-number'
import {
  DEFAULT_PLAN,
  planForVolume,
  PAID_CONCURRENCY_SPAN
} from 'helpers/pro-plans'
import {
  SCREENSHOT_PROXY_FEATURE,
  SCREENSHOT_PROXY_NOTE
} from 'helpers/screenshot-proxy'
import { PROXY_LOCATION_COUNTRIES } from 'helpers/proxy-locations'
import { benchmarkClaims } from 'components/patterns/SpeedSection/claims'
import {
  formatPerThousand,
  missing
} from 'components/patterns/ProductStory/price-comparison'
import { AlternativePricingTitle } from 'components/patterns/ProductStory/alternative-section'
import { colors } from 'theme'
import { CDN_EDGES } from 'helpers/cdn-edges'
import { benchmarkAgainst } from 'components/patterns/SpeedSection/screenshot-api-benchmark'

const NBSP = '\u00a0'

const COMPETITOR_PRICE = 35
const COMPETITOR_VOLUME = 10000
export const COMPETITOR_FREE_SCREENSHOTS = 100
const COMPETITOR_LITE_PRICE = 7
const COMPETITOR_RATE_LIMIT = 20
const COMPETITOR_BURST = 400
const COMPETITOR_LITE_VOLUME = 1000
const CHECKED_AT = '2026-11-18'

export const BENCHMARK_DATA = benchmarkAgainst('apiflash')

export const SPEED = benchmarkClaims(BENCHMARK_DATA, 'apiflash')

const PLAN = planForVolume(COMPETITOR_VOLUME)
const PLAN_PRICE = PLAN.monthlyPrice.USD
const PRICE_GAP = PLAN_PRICE - COMPETITOR_PRICE
const COMPETITOR_PER_THOUSAND = formatPerThousand(
  COMPETITOR_PRICE,
  COMPETITOR_VOLUME,
  'screenshots'
)
const MICROLINK_PER_THOUSAND = formatPerThousand(
  PLAN_PRICE,
  PLAN.reqsPerMonthTotal,
  'requests'
)

export const PRICING_FACTS = {
  competitorPrice: COMPETITOR_PRICE,
  competitorVolume: formatNumber(COMPETITOR_VOLUME),
  competitorFree: COMPETITOR_FREE_SCREENSHOTS,
  competitorRateLimit: COMPETITOR_RATE_LIMIT,
  competitorBurst: COMPETITOR_BURST,
  competitorLitePrice: COMPETITOR_LITE_PRICE,
  competitorLiteVolume: formatNumber(COMPETITOR_LITE_VOLUME),
  microlinkPlan: PLAN.name,
  microlinkPrice: PLAN_PRICE,
  microlinkVolume: PLAN.reqsPerMonth,
  priceGap: PRICE_GAP
}

export const PRICE_COMPARISON = {
  title: (
    <AlternativePricingTitle
      lead='ApiFlash costs less.'
      highlight={'Microlink returns\u00a0more.'}
    />
  ),
  caption: `Microlink${NBSP}${PLAN.name} bills requests: ${
    PLAN.reqsPerMonth
  } for $${PLAN_PRICE}${NBSP}per${NBSP}month. ApiFlash${NBSP}Medium bills screenshots: ${formatNumber(
    COMPETITOR_VOLUME
  )} for $${COMPETITOR_PRICE}${NBSP}per${NBSP}month.`,
  microlink: {
    plan: PLAN,
    cta: 'alternative-apiflash:pricing',
    secondaryHref: '/screenshot',
    secondaryLabel: 'Explore the Screenshot API',
    items: [`Screenshots, PDF, metadata, previews, and remote${NBSP}JS`]
  },
  competitor: {
    name: 'ApiFlash Medium',
    price: COMPETITOR_PRICE,
    quota: COMPETITOR_VOLUME,
    unit: 'screenshots',
    items: [
      `Free plan: ${COMPETITOR_FREE_SCREENSHOTS}${NBSP}screenshots/month`,
      missing(
        `${COMPETITOR_RATE_LIMIT}${NBSP}requests/second cap, burst${NBSP}${COMPETITOR_BURST}`
      ),
      `PNG, JPEG, and WebP${NBSP}screenshots`,
      `Export to${NBSP}S3`,
      `Priority${NBSP}support`
    ],
    source: 'https://apiflash.com/',
    checkedAt: CHECKED_AT
  },
  note: `For the same volume, Microlink ${PLAN.name} costs $${PRICE_GAP} more per month: ${MICROLINK_PER_THOUSAND} against ${COMPETITOR_PER_THOUSAND}. One request can also return the PDF, metadata, and link${NBSP}preview.`
}

export const LAST_VERIFIED = formatCheckedAt(
  PRICE_COMPARISON.competitor.checkedAt
)

export const CTA = {
  caption: `${SPEED.averageRatio}× faster on average than ApiFlash in our benchmark, with PDF, metadata, and link previews on the same${NBSP}key.`,
  cta: 'alternative-apiflash:footer-cta',
  links: [
    { href: '/screenshot', label: 'Explore the Screenshot API' },
    { href: '/docs/guides/screenshot', label: 'Read the screenshot guide' }
  ]
}

export const FAQ_CAPTION = `Cost per screenshot, rate limits, storage, and migration, from ApiFlash’s public${NBSP}site.`

const SPEED_ANSWER = `In the ${SPEED.run} benchmark, Microlink averaged ${SPEED.microlinkAverage} per cold start and ApiFlash averaged ${SPEED.competitorAverage} on the same ${SPEED.urls}\u2011URL suite: ${SPEED.averageRatio}× faster on average. Microlink was up to ${SPEED.widestGap.ratio}× faster on ${SPEED.widestGap.host}: ${SPEED.widestGap.microlink} against\u00a0${SPEED.widestGap.competitor}.`

export const FAQ_ITEMS = [
  {
    question: 'Why switch from ApiFlash to Microlink for production workloads?',
    text: 'ApiFlash is a straightforward screenshot API. Microlink adds lower cold-start latency, no per-minute rate limit on paid plans, PDFs, metadata, link previews, and built-in antibot handling, all from the same API and the same key. ApiFlash stays focused on screenshot capture, while Microlink covers screenshot workflows that usually spill into scraping, previews, automation, or AI\u00a0pipelines.'
  },
  {
    question: 'How fast is Microlink against ApiFlash in the benchmark?',
    text: `${SPEED_ANSWER} The best screenshot APIs post ranks all six on speed and price per 1,000.`,
    answer: (
      <div>
        {SPEED_ANSWER} The{' '}
        <Link href='/blog/best-screenshot-apis'>best screenshot APIs</Link> post
        ranks all six on speed and price per 1,000.
      </div>
    )
  },
  {
    question: 'How does Microlink pricing compare to ApiFlash?',
    text: `ApiFlash costs less for screenshots alone. ApiFlash Medium is $${COMPETITOR_PRICE}/month for ${formatNumber(
      COMPETITOR_VOLUME
    )} screenshots. Microlink ${PLAN.name} is $${PLAN_PRICE}/month for ${
      PLAN.reqsPerMonth
    } requests, $${PRICE_GAP} more per month: ${COMPETITOR_PER_THOUSAND} on ApiFlash Medium against ${MICROLINK_PER_THOUSAND} on Microlink ${
      PLAN.name
    }. One Microlink request can return the screenshot, the PDF, and the metadata, so weigh the difference against paying for a second\u00a0service.`
  },
  {
    question: 'Can I migrate from ApiFlash urltoimage to Microlink quickly?',
    text: 'Usually, yes. ApiFlash uses a urltoimage endpoint with parameters like url, full_page, format, wait_for, headers, and cookies. Microlink supports the same capture concepts, even though some parameter names differ. In practice, most migrations are endpoint-and-parameter mapping\u00a0work.',
    answer: (
      <>
        <div>
          Usually, yes. ApiFlash uses a <b>urltoimage</b> endpoint with
          parameters like <b>url</b>, <b>full_page</b>, <b>format</b>,{' '}
          <b>wait_for</b>, <b>headers</b>, and <b>cookies</b>. Microlink
          supports the same capture concepts, even though some parameter names
          differ.
        </div>
        <div>
          In practice, most migrations are endpoint&#8209;and&#8209;parameter
          mapping work. Start from the{' '}
          <Link href='/docs/guides/screenshot'>screenshot&nbsp;docs</Link> and
          adapt your existing request&nbsp;shape.
        </div>
      </>
    )
  },
  {
    question: 'What if I depend on ApiFlash S3 export?',
    text: 'ApiFlash includes Export to S3 on its plans, while Microlink does not offer native S3 or cloud-storage upload. If your current workflow is capture and push straight to S3, you would need to add that storage step yourself after the Microlink\u00a0response.'
  },
  {
    question: 'Does Microlink handle bot-protected pages better than ApiFlash?',
    text: `With an API key, Microlink retries the block for you. ApiFlash says some strict bot protections may still block access and recommends supplying your own proxy through the proxy parameter. A Microlink screenshot blocked by a bot wall is retried from the page HTML fetched through proxy tiers. If the wall holds, the request returns EPROXYNEEDED. To route the whole capture, proxy.location sends it through a proxy in one of ${PROXY_LOCATION_COUNTRIES} countries with no proxy account of your own, and proxy.url takes your own server. Both work on every API key, free\u00a0included.`
  },
  {
    question:
      'Is Microlink overkill if I only need simple website screenshots?',
    text: 'Possibly. If all you need is a focused screenshot API with PNG, JPEG, or WebP output plus full-page and mobile captures, ApiFlash is simpler and built for that use case. Microlink fits when screenshot capture is one part of the workflow and the same API also covers metadata, PDF, previews, remote JS, or antibot-protected\u00a0URLs.'
  },
  {
    question: 'Does Microlink have a more generous free plan than ApiFlash?',
    text: `ApiFlash gives you ${COMPETITOR_FREE_SCREENSHOTS} free screenshots per month. Microlink gives you ${FREE_PLAN_REQUESTS_PER_DAY} requests/day, renews daily, no credit card, so you test the browser API with proxy, headers and ttl. If you are evaluating an ApiFlash replacement gradually, the same request also returns metadata, PDF or markdown, so one call tests the whole\u00a0migration.`
  }
]

export const SERVICE_COLORS = {
  microlink: colors.red6,
  apiflash: colors.gray5
}

const ENTERPRISE_PLAN = 'Enterprise plan'

const COMPARISON_DATA = [
  {
    feature: 'Free\u00a0plan',
    microlink: `${FREE_PLAN_REQUESTS_PER_DAY}/day, renews\u00a0daily`,
    apiflash: `${PRICING_FACTS.competitorFree}/month`
  },
  {
    feature: 'Rate\u00a0limit',
    microlink: `No per\u2011minute limit on paid\u00a0plans; ${PAID_CONCURRENCY_SPAN} at\u00a0a\u00a0time`,
    apiflash: `${PRICING_FACTS.competitorRateLimit}/s, burst\u00a0${PRICING_FACTS.competitorBurst}`
  },
  { feature: 'WebP\u00a0output', microlink: true, apiflash: true },
  { feature: 'PDF\u00a0generation', microlink: true, apiflash: false },
  {
    feature: 'Video output\u00a0(MP4)',
    microlink: true,
    apiflash: false
  },
  { feature: 'Dark/light mode\u00a0capture', microlink: true, apiflash: false },
  {
    feature: 'Device emulation\u00a0presets',
    microlink: true,
    apiflash: false
  },
  { feature: 'Signed request\u00a0URLs', microlink: true, apiflash: false },
  { feature: 'S3 direct\u00a0upload', microlink: false, apiflash: true },
  {
    feature: SCREENSHOT_PROXY_FEATURE,
    note: `${SCREENSHOT_PROXY_NOTE} ApiFlash lists managed proxies on its custom Enterprise\u00a0plan.`,
    microlink: true,
    apiflash: ENTERPRISE_PLAN
  },
  {
    feature: 'Proxy IP\u00a0geolocation',
    note: `Microlink proxy.location takes any of ${PROXY_LOCATION_COUNTRIES} ISO country codes on every API key, free included. ApiFlash sets the proxy country on\u00a0Enterprise.`,
    microlink: `${PROXY_LOCATION_COUNTRIES}\u00a0countries`,
    apiflash: ENTERPRISE_PLAN
  },
  {
    feature: 'Antibot and CAPTCHA (30+\u00a0providers)',
    microlink: true,
    apiflash: false
  },
  { feature: 'Metadata\u00a0extraction', microlink: true, apiflash: false },
  {
    feature: 'Link\u00a0previews',
    note: (
      <>
        <Link href='/link-preview'>Link&nbsp;preview&nbsp;API</Link> returns the
        oEmbed iframe, card fields, and media in one&nbsp;call.
      </>
    ),
    microlink: true,
    apiflash: false
  },
  {
    feature: 'Remote JS execution (return\u00a0values)',
    microlink: true,
    apiflash: false
  },
  {
    feature: 'Markdown, Lighthouse and tech\u00a0detection',
    microlink: true,
    apiflash: false
  },
  { feature: 'Browser chrome\u00a0overlay', microlink: true, apiflash: false },
  {
    feature: `${CDN_EDGES} CDN edge\u00a0nodes`,
    microlink: true,
    apiflash: false
  },
  {
    feature: 'Open\u2011source core\u00a0(MIT)',
    microlink: true,
    apiflash: false
  }
]

const WHY_SWITCH_ITEMS = [
  {
    number: '01',
    title: 'Less waiting in the critical\u00a0path',
    description: (
      <>
        ApiFlash averaged <b>{SPEED.competitorAverage}</b> in the benchmark.
        Microlink averaged <b>{SPEED.microlinkAverage}</b>. That is{' '}
        <b>{SPEED.averageRatio}&times; faster on average</b>, and up to{' '}
        {SPEED.widestGap.ratio}&times; faster on&nbsp;{SPEED.widestGap.host}.
      </>
    )
  },
  {
    number: '02',
    title: `$${PRICING_FACTS.priceGap} more, and more than\u00a0screenshots`,
    description: (
      <>
        ApiFlash Medium is <b>${PRICING_FACTS.competitorPrice}</b> for{' '}
        {PRICING_FACTS.competitorVolume} screenshots, the lower price if an
        image is all you need. Microlink {PRICING_FACTS.microlinkPlan} is{' '}
        <b>
          ${PRICING_FACTS.microlinkPrice} for {PRICING_FACTS.microlinkVolume}{' '}
          requests
        </b>
        , and one request can also return the PDF and the&nbsp;metadata.
      </>
    )
  },
  {
    number: '03',
    title: 'No second tool when requirements\u00a0grow',
    description: (
      <>
        ApiFlash stays focused on screenshots. Microlink also gives you{' '}
        <b>PDFs, metadata extraction, link previews, remote JS</b>, and more
        from <b>the same&nbsp;integration</b>.
      </>
    )
  },
  {
    number: '04',
    title: 'A managed proxy on every API\u00a0key',
    description: (
      <>
        ApiFlash documents a BYO&#8209;proxy approach when stricter bot
        protection gets in the way, and lists managed proxies on its custom
        Enterprise plan. On Microlink, set{' '}
        <Link href='/docs/api/parameters/proxy/location'>proxy.location</Link>{' '}
        and the capture goes through a proxy in one of{' '}
        {PROXY_LOCATION_COUNTRIES} countries, or set{' '}
        <Link href='/docs/api/parameters/proxy/url'>proxy.url</Link> for your
        own server. Both work on every API key, free included, and you opt in
        per&nbsp;request.
      </>
    )
  },
  {
    number: '05',
    title: 'A free tier with proxy, headers and\u00a0ttl',
    description: (
      <>
        ApiFlash offers {PRICING_FACTS.competitorFree} free screenshots per
        month. Microlink gives you{' '}
        <b>
          {FREE_PLAN_REQUESTS_PER_DAY} requests/day, renews daily, no credit
          card
        </b>
        , with proxy, PDF, metadata and browser automation included, so the free
        tier covers every&nbsp;product.
      </>
    )
  },
  {
    number: '06',
    title: 'Open\u2011source core\u00a0(MIT)',
    description: (
      <>
        Metascraper, MQL, and Browserless are <b>MIT-licensed</b> on GitHub.
        Read the core engine, fork it, or self&#8209;host it. ApiFlash is
        closed&nbsp;source.
      </>
    )
  }
]

const HONESTY_ITEMS = [
  {
    title: 'S3 export built\u00a0in',
    description:
      'ApiFlash includes Export to S3 on every plan, free included. Microlink does not provide native S3 or cloud\u2011storage upload, so you would need to add that storage step\u00a0yourself.'
  },
  {
    title: 'Lower price per\u00a0screenshot',
    description: `ApiFlash Lite is $${PRICING_FACTS.competitorLitePrice}/month for ${PRICING_FACTS.competitorLiteVolume} screenshots and Medium is $${PRICING_FACTS.competitorPrice} for ${PRICING_FACTS.competitorVolume}. Microlink ${DEFAULT_PLAN.name} is $${DEFAULT_PLAN.monthlyPrice.USD}/month for ${DEFAULT_PLAN.reqsPerMonth} requests and ${PRICING_FACTS.microlinkPlan} is $${PRICING_FACTS.microlinkPrice} for\u00a0${PRICING_FACTS.microlinkVolume}.`
  },
  {
    title: 'AWS Lambda + isolated Chrome\u00a0model',
    description:
      'ApiFlash runs on AWS Lambda and says each screenshot gets a brand\u2011new isolated Chrome instance that is destroyed after capture. No cookies, cache, or session state carry over from one capture to the\u00a0next.'
  }
]

const META_TITLE = 'ApiFlash Alternative for Production Screenshot Workloads'

const META_FACTS = `Microlink is ${SPEED.averageRatio}× faster on average than ApiFlash in our benchmark and costs $${PRICING_FACTS.microlinkPrice} for ${PRICING_FACTS.microlinkVolume} requests vs $${PRICING_FACTS.competitorPrice} for ${PRICING_FACTS.competitorVolume} screenshots`

export const META = {
  title: META_TITLE,
  description: `Microlink vs ApiFlash: ${SPEED.averageRatio}× faster on average in our benchmark, with PDF, metadata, and link previews. ${PRICING_FACTS.microlinkVolume} requests for $${PRICING_FACTS.microlinkPrice} against $${PRICING_FACTS.competitorPrice}.`
}

export const STRUCTURED = alternativeStructured({
  slug: 'apiflash',
  name: META_TITLE,
  description: `Compare Microlink and ApiFlash for production screenshot workloads. ${META_FACTS}. It covers screenshots, PDF, metadata, previews, and remote JS from one\u00a0API.`,
  faqItems: FAQ_ITEMS
})

export const WHY_SWITCH = {
  caption: <>The usual reasons teams move from ApiFlash to Microlink.</>,
  items: WHY_SWITCH_ITEMS
}

export const COMPARISON = {
  caption: (
    <>
      ApiFlash facts come from its public site and docs. Rows where it does
      more, such as S3 upload, are listed&nbsp;too.
    </>
  ),
  columns: ['Microlink', 'ApiFlash'],
  rows: COMPARISON_DATA,
  competitorKey: 'apiflash',
  lastVerified: LAST_VERIFIED
}

export const HONESTY = {
  title: (
    <>
      When <GradientText>ApiFlash</GradientText> is the better&nbsp;pick.
    </>
  ),
  caption: `S3 export, a lower price per screenshot, and a fresh Chrome per${NBSP}capture.`,
  items: HONESTY_ITEMS
}
