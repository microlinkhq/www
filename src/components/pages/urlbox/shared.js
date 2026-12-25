import React from 'react'

import { Link } from 'components/elements/Link'
import {
  GradientText,
  alternativeStructured,
  formatCheckedAt
} from 'components/patterns/ProductStory'
import { missing } from 'components/patterns/ProductStory/price-comparison'
import { openSourceFaqItem } from 'components/patterns/ProductStory/alternative-open-source'
import { AlternativePricingTitle } from 'components/patterns/ProductStory/alternative-section'
import { CDN_EDGES } from 'helpers/cdn-edges'
import { FREE_PLAN_REQUESTS_PER_DAY } from 'helpers/free-tier'
import { formatNumber } from 'helpers/format-number'
import {
  perThousand,
  planForVolume,
  pricePerThousand,
  PAID_CONCURRENCY,
  PAID_CONCURRENCY_SPAN
} from 'helpers/pro-plans'
import {
  SCREENSHOT_PROXY_FEATURE,
  SCREENSHOT_PROXY_NOTE
} from 'helpers/screenshot-proxy'
import { PROXY_LOCATION_COUNTRIES } from 'helpers/proxy-locations'
import {
  benchmarkClaims,
  formatDuration
} from 'components/patterns/SpeedSection/claims'
import { colors } from 'theme'
import { benchmarkAgainst } from 'components/patterns/SpeedSection/screenshot-api-benchmark'

export const COMPETITOR_PRICE = 49
const COMPETITOR_VOLUME = 5000
const ULTRA_PRICE = 99
const ULTRA_VOLUME = 15000
export const COMPETITOR_RATE_LIMIT = 60
const ULTRA_RATE_LIMIT = 250
const ENTRY_PRICE = 19
const BUSINESS_BASE_PRICE = 495
const BUSINESS_PRICE_PER_1000 = 3
const PLAN = planForVolume(COMPETITOR_VOLUME)
export const PLAN_NAME = PLAN.name
export const PLAN_PRICE = PLAN.monthlyPrice.USD
const PRICE_GAP = PLAN_PRICE - COMPETITOR_PRICE
const ULTRA_PLAN = planForVolume(ULTRA_VOLUME)

const ratio = (volume, base) => Number((volume / base).toFixed(1))

const VOLUME_RATIO = ratio(PLAN.reqsPerMonthTotal, COMPETITOR_VOLUME)
const ULTRA_VOLUME_RATIO = ratio(ULTRA_PLAN.reqsPerMonthTotal, ULTRA_VOLUME)
export const MICROLINK_REQUESTS = PLAN.reqsPerMonth
export const COMPETITOR_RENDERS = formatNumber(COMPETITOR_VOLUME)
const BUSINESS_COST_AT_MICROLINK_VOLUME =
  BUSINESS_BASE_PRICE +
  (PLAN.reqsPerMonthTotal / 1000) * BUSINESS_PRICE_PER_1000
const BUSINESS_PRICING = `$${BUSINESS_BASE_PRICE} base plus $${BUSINESS_PRICE_PER_1000} per 1,000\u00a0renders`

const MICROLINK_PRICE_PER_1000 = pricePerThousand(PLAN, 'USD')
const COMPETITOR_PRICE_PER_1000 = perThousand(
  COMPETITOR_PRICE,
  COMPETITOR_VOLUME
)
const ULTRA_PRICE_PER_1000 = perThousand(ULTRA_PRICE, ULTRA_VOLUME)

const CHECKED_AT = '2026-11-18'
export const LAST_VERIFIED = formatCheckedAt(CHECKED_AT)

export const PRICE_COMPARISON = {
  title: (
    <AlternativePricingTitle
      lead={`$${PRICE_GAP} more.`}
      highlight={`${VOLUME_RATIO}× the\u00a0requests.`}
    />
  ),
  caption: `Microlink\u00a0${PLAN_NAME} bills requests: ${MICROLINK_REQUESTS} for $${PLAN_PRICE}\u00a0per\u00a0month. Urlbox\u00a0Hi\u2011Fi bills renders: ${COMPETITOR_RENDERS} for $${COMPETITOR_PRICE}\u00a0per\u00a0month.`,
  microlink: {
    plan: PLAN,
    cta: 'alternative-urlbox:pricing',
    secondaryHref: '/screenshot',
    secondaryLabel: 'Explore the Screenshot API',
    items: ['Screenshots, PDF, metadata, previews, and remote\u00a0JS']
  },
  competitor: {
    name: 'Urlbox Hi\u2011Fi',
    price: COMPETITOR_PRICE,
    quota: COMPETITOR_VOLUME,
    unit: 'renders',
    items: [
      missing('No free plan'),
      missing(`${COMPETITOR_RATE_LIMIT}\u00a0requests/minute cap`),
      'Screenshots, PDF, metadata, and\u00a0markdown',
      'Save to your own S3\u00a0bucket'
    ],
    source: 'https://urlbox.com/pricing',
    checkedAt: CHECKED_AT
  },
  note: `Microlink ${PLAN_NAME} costs $${PRICE_GAP} more per month for ${VOLUME_RATIO}× the volume: $${MICROLINK_PRICE_PER_1000} per 1,000 against $${COMPETITOR_PRICE_PER_1000}. If you stay under ${COMPETITOR_RENDERS} renders, Urlbox Hi\u2011Fi is the smaller\u00a0bill.`
}

export const BENCHMARK_DATA = benchmarkAgainst('urlbox')

export const SPEED = benchmarkClaims(BENCHMARK_DATA, 'urlbox')

export const CTA = {
  caption: `$${MICROLINK_PRICE_PER_1000} per 1,000 requests against $${COMPETITOR_PRICE_PER_1000} on Hi\u2011Fi, ${SPEED.averageRatio}× faster on average in our benchmark. Point one Urlbox request at the Screenshot API and compare the\u00a0result.`,
  cta: 'alternative-urlbox:footer-cta',
  links: [
    { href: '/screenshot', label: 'Explore the Screenshot API' },
    { href: '/docs/guides/screenshot', label: 'Read the screenshot guide' }
  ]
}

export const FAQ_CAPTION =
  'Pricing, rate limits, free access and what a move from Urlbox takes.'

const SPEED_ANSWER = `Both services produce high-quality screenshots using Chromium. Urlbox emphasizes pixel-perfect rendering with macOS-quality emoji and webfont support, plus optional GPU rendering for WebGL-heavy sites. Microlink was ${SPEED.averageRatio}× faster on average in our ${SPEED.run}\u00a0benchmark.`

export const FAQ_ITEMS = [
  {
    question: 'Is there a free Urlbox alternative?',
    text: `Yes. Microlink’s free tier includes ${FREE_PLAN_REQUESTS_PER_DAY} requests/day, renews daily, no credit card, with proxy, headers and ttl, served from the same ${CDN_EDGES} edge network as paid plans. Urlbox does not offer a free plan. Its entry point is a 7-day free trial on paid plans, after which you need a subscription starting at\u00a0$${ENTRY_PRICE}/month.`,
    answer: (
      <>
        <div>
          Yes. Microlink’s <Link href='/pricing'>free&nbsp;tier</Link> includes{' '}
          {FREE_PLAN_REQUESTS_PER_DAY}&nbsp;requests/day, renews daily, no
          credit card, with proxy, headers and ttl, served from the same{' '}
          {CDN_EDGES} edge network as paid&nbsp;plans.
        </div>
        <div>
          Urlbox does not offer a free plan. Its entry point is a 7-day free
          trial on paid plans, after which you need a subscription starting
          at&nbsp;${ENTRY_PRICE}/month.
        </div>
      </>
    )
  },
  {
    question: 'How does Microlink compare to Urlbox for screenshot quality?',
    text: `${SPEED_ANSWER} See how six screenshot APIs compare on speed and price.`,
    answer: (
      <div>
        {SPEED_ANSWER} See{' '}
        <Link href='/blog/best-screenshot-apis'>
          how six screenshot APIs compare
        </Link>{' '}
        on speed and price.
      </div>
    )
  },
  {
    question: 'Can I migrate from Urlbox to Microlink easily?',
    text: 'Yes. Urlbox uses render links and a REST API with parameters like url, width, full_page, format, and selector. Microlink accepts the same capture concepts under its own parameter names. Most migrations are endpoint-and-key swaps. The screenshot docs cover every parameter with examples. Paste your Urlbox integration into any LLM and ask it to migrate to Microlink. Or email hello@microlink.io and we’ll help\u00a0directly.',
    answer: (
      <>
        <div>
          Yes. Urlbox uses render links and a REST API with parameters like{' '}
          <i>url</i>, <i>width</i>, <i>full_page</i>, <i>format</i>, and{' '}
          <i>selector</i>. Microlink accepts the same capture concepts under its
          own parameter names. Most migrations are endpoint-and-key swaps. The{' '}
          <Link href='/docs/guides/screenshot'>screenshot&nbsp;docs</Link> cover
          every parameter with&nbsp;examples.
        </div>
        <div>
          Paste your Urlbox integration into any LLM and ask it to migrate to
          Microlink. Or email{' '}
          <Link href='mailto:hello@microlink.io'>hello@microlink.io</Link> and
          we’ll help&nbsp;directly.
        </div>
      </>
    )
  },
  {
    question: 'When is Microlink the better value than Urlbox?',
    text: `Urlbox is feature-rich and a strong fit when you need screenshot-first extras like SVG output, scrolling video, LLM analysis, or CaptureDeck. Microlink becomes the better value when you render more than ${COMPETITOR_RENDERS} pages a month and want lower cost per render plus screenshots, PDF generation, metadata/Open Graph extraction, link previews, remote JavaScript execution, and Lighthouse audits from one API key and one\u00a0integration.`
  },
  openSourceFaqItem({
    closedSource:
      'Urlbox is closed-source. There is no way to inspect or audit the engine processing your\u00a0requests.'
  }),
  {
    question: 'How much does Urlbox cost compared to Microlink?',
    text: `Urlbox Hi-Fi is $${COMPETITOR_PRICE}/month for ${COMPETITOR_RENDERS} renders ($${COMPETITOR_PRICE_PER_1000} per 1,000). Urlbox Ultra is $${ULTRA_PRICE}/month for ${formatNumber(
      ULTRA_VOLUME
    )} renders ($${ULTRA_PRICE_PER_1000} per 1,000). Microlink ${PLAN_NAME} is $${PLAN_PRICE}/month for ${MICROLINK_REQUESTS} requests ($${MICROLINK_PRICE_PER_1000} per 1,000), and ${
      ULTRA_PLAN.name
    } is $${ULTRA_PLAN.monthlyPrice.USD}/month for ${
      ULTRA_PLAN.reqsPerMonth
    } ($${pricePerThousand(
      ULTRA_PLAN,
      'USD'
    )} per 1,000), with no per-minute rate limit on paid plans. Against Hi-Fi that is $${PRICE_GAP} more for ${VOLUME_RATIO}× the volume. Against Ultra it is ${ULTRA_VOLUME_RATIO}× the volume for the same\u00a0price.`,
    answer: (
      <>
        <div>
          Urlbox Hi-Fi is ${COMPETITOR_PRICE}/month for {COMPETITOR_RENDERS}{' '}
          renders (${COMPETITOR_PRICE_PER_1000} per 1,000). Urlbox Ultra is $
          {ULTRA_PRICE}/month for {formatNumber(ULTRA_VOLUME)} renders ($
          {ULTRA_PRICE_PER_1000} per 1,000). Microlink {PLAN_NAME} is $
          {PLAN_PRICE}/month for {MICROLINK_REQUESTS} requests ($
          {MICROLINK_PRICE_PER_1000} per 1,000), and {ULTRA_PLAN.name} is $
          {ULTRA_PLAN.monthlyPrice.USD}/month for {ULTRA_PLAN.reqsPerMonth} ($
          {pricePerThousand(ULTRA_PLAN, 'USD')} per 1,000), with no per-minute
          rate limit on paid&nbsp;plans.
        </div>
        <div>
          Against Hi-Fi that is ${PRICE_GAP} more for {VOLUME_RATIO}&times; the
          volume. Against Ultra it is {ULTRA_VOLUME_RATIO}&times; the volume for
          the same&nbsp;price.
        </div>
      </>
    )
  },
  {
    question: 'Does Microlink have rate limits?',
    text: `There is no per-minute rate limit on paid plans. They run ${PAID_CONCURRENCY}, up to your monthly request quota. Urlbox caps requests per minute by plan (${COMPETITOR_RATE_LIMIT} on Hi-Fi, ${ULTRA_RATE_LIMIT} on Ultra), so higher throughput requires higher-tier\u00a0plans.`
  },
  {
    question: 'How does Microlink handle sites with cookie banners or ads?',
    text: 'Both Microlink and Urlbox support ad blocking and cookie banner removal. Microlink uses the adblock parameter and custom CSS/JS injection to dismiss consent dialogs before the screenshot is taken. You can also use styles to hide specific elements with\u00a0CSS.',
    answer: (
      <>
        <div>
          Both Microlink and Urlbox support ad blocking and cookie banner
          removal. Microlink uses the{' '}
          <Link href='/docs/api/parameters/adblock'>adblock</Link> parameter and
          custom CSS/JS injection to dismiss consent dialogs before the
          screenshot is&nbsp;taken.
        </div>
        <div>
          Use <Link href='/docs/api/parameters/styles'>styles</Link> to hide
          specific elements with CSS: sticky banners, chat widgets, or any
          overlay that clutters the&nbsp;capture.
        </div>
      </>
    )
  },
  {
    question: 'What uptime and SLA does Microlink guarantee?',
    text: `Microlink commits to 99.9% uptime on paid plans. Requests are served from ${CDN_EDGES} Cloudflare edge nodes worldwide, so latency and availability stay consistent regardless of where the caller is\u00a0located.`
  }
]

const MONTHLY_SCREENSHOTS = 100000

const MS_PER_HOUR = 3600000

const SAVED_MS_PER_REQUEST =
  BENCHMARK_DATA.results.urlbox.summary.avgColdDuration -
  BENCHMARK_DATA.results.microlink.summary.avgColdDuration

const SAVED_HOURS_PER_MONTH = Math.round(
  (MONTHLY_SCREENSHOTS * SAVED_MS_PER_REQUEST) / MS_PER_HOUR
)

export const SERVICE_COLORS = {
  microlink: colors.red6,
  urlbox: colors.gray5
}

const COMPARISON_DATA = [
  {
    feature: `Free tier (${FREE_PLAN_REQUESTS_PER_DAY} requests/day, renews\u00a0daily)`,
    microlink: true,
    urlbox: false
  },
  {
    feature: 'Rate\u00a0limit',
    microlink: `No per\u2011minute limit on paid\u00a0plans; ${PAID_CONCURRENCY_SPAN} at\u00a0a\u00a0time`,
    urlbox: `${COMPETITOR_RATE_LIMIT}/min on\u00a0Hi\u2011Fi`
  },
  { feature: 'PDF\u00a0generation', microlink: true, urlbox: true },
  { feature: 'Metadata extraction\u00a0(JSON)', microlink: true, urlbox: true },
  { feature: 'Video\u00a0output', microlink: true, urlbox: 'Ultra+' },
  {
    feature: SCREENSHOT_PROXY_FEATURE,
    microlink: true,
    urlbox: 'Paid add\u2011on',
    note: `${SCREENSHOT_PROXY_NOTE} Urlbox sells managed proxies through its pov option, billed at 2× to 50× the\u00a0render.`
  },
  {
    feature: 'Antibot and CAPTCHA (30+\u00a0providers)',
    microlink: true,
    urlbox: 'Partial',
    note: 'Urlbox documents stealth mode, captcha solving and retries through\u00a0proxies.'
  },
  {
    feature: 'Link\u00a0previews',
    note: (
      <>
        <Link href='/link-preview'>Link&nbsp;preview&nbsp;API</Link> returns the
        oEmbed iframe, card fields, and media in one&nbsp;call.
      </>
    ),
    microlink: true,
    urlbox: false
  },
  {
    feature: 'Remote JS execution (return\u00a0values)',
    microlink: true,
    urlbox: 'Ultra+',
    note: 'Urlbox returns data from custom JS under metadata.custom on Ultra and\u00a0above.'
  },
  { feature: 'Browser chrome\u00a0overlay', microlink: true, urlbox: false },
  {
    feature: 'Lighthouse audits and tech\u00a0detection',
    microlink: true,
    urlbox: false
  },
  {
    feature: 'Open\u2011source core\u00a0(MIT)',
    microlink: true,
    urlbox: false
  },
  { feature: 'GPU\u00a0rendering', microlink: false, urlbox: 'Ultra+' },
  { feature: 'SVG\u00a0output', microlink: false, urlbox: true },
  {
    feature: 'LLM integration (vision\u00a0models)',
    microlink: false,
    urlbox: true
  },
  {
    feature: 'Scrolling video\u00a0capture',
    microlink: false,
    urlbox: 'Ultra+'
  },
  {
    feature: 'Cloud storage integrations\u00a0(plan\u2011gated)',
    microlink: false,
    urlbox: true,
    note: 'Urlbox documents S3\u2011compatible storage, plus Azure and GCS\u00a0workflows.'
  },
  {
    feature: 'Bulk screenshot tool\u00a0(CaptureDeck)',
    microlink: false,
    urlbox: true
  },
  {
    feature: 'Scheduled and no\u2011code workflows (Zapier,\u00a0Airtable…)',
    microlink: 'Partial',
    urlbox: true,
    note: 'Urlbox documents recurring capture flows through Zapier and no\u2011code\u00a0automation.'
  },
  { feature: 'SOC 2 Type II\u00a0attested', microlink: false, urlbox: true }
]

const WHY_SWITCH_ITEMS = [
  {
    number: '01',
    title: `${VOLUME_RATIO}× the requests for $${PRICE_GAP}\u00a0more`,
    description: (
      <>
        Urlbox Hi&#8209;Fi: {COMPETITOR_RENDERS} renders for{' '}
        <b>${COMPETITOR_PRICE}/month</b>. Microlink {PLAN_NAME}:{' '}
        <b>
          {MICROLINK_REQUESTS} requests for ${PLAN_PRICE}
        </b>
        . On Urlbox Business, that volume costs $
        {BUSINESS_COST_AT_MICROLINK_VOLUME}&nbsp;({BUSINESS_PRICING}).
      </>
    )
  },
  {
    number: '02',
    title: 'API latency compounds at\u00a0scale',
    description: (
      <>
        At {formatNumber(MONTHLY_SCREENSHOTS)} screenshots/month, saving{' '}
        {formatDuration(SAVED_MS_PER_REQUEST)} per request recovers about{' '}
        <b>{SAVED_HOURS_PER_MONTH}&nbsp;hours of pipeline time</b>. Microlink is{' '}
        <b>{SPEED.averageRatio}&times; faster on average</b>, and up to{' '}
        <b>{SPEED.widestGap.ratio}&times; faster</b> on&nbsp;
        {SPEED.widestGap.host}.
      </>
    )
  },
  {
    number: '03',
    title: 'Screenshot, PDF, metadata, previews, and remote\u00a0JS',
    description: (
      <>
        Microlink handles screenshots, PDFs, metadata extraction, link previews,
        and remote JS in <b>a single integration</b> under one API&nbsp;key.
      </>
    )
  },
  {
    number: '04',
    title: 'A free tier that renews\u00a0daily',
    description: (
      <>
        Microlink gives you <b>{FREE_PLAN_REQUESTS_PER_DAY} requests/day</b>,
        renews daily, no credit card, with proxy, headers and ttl. Urlbox only
        offers a <b>7&#8209;day trial</b>. After that, you
        {'\u2019'}re on a paid plan or locked out.
      </>
    )
  },
  {
    number: '05',
    title: 'A managed proxy on every API\u00a0key',
    description: (
      <>
        Set{' '}
        <Link href='/docs/api/parameters/proxy/location'>proxy.location</Link>{' '}
        and Microlink routes the capture through a proxy in one of{' '}
        {PROXY_LOCATION_COUNTRIES} countries, or set{' '}
        <Link href='/docs/api/parameters/proxy/url'>proxy.url</Link> for your
        own server, on every API key, free included, at the standard request
        price. Urlbox sells managed proxies as a paid add&#8209;on billed
        per&nbsp;render.
      </>
    )
  },
  {
    number: '06',
    title: 'Open\u2011source core\u00a0(MIT)',
    description: (
      <>
        Metascraper, MQL, and Browserless are <b>MIT&#8209;licensed</b> on
        GitHub. Read the core engine, fork it, or self&#8209;host&nbsp;it.
      </>
    )
  }
]

const HONESTY_ITEMS = [
  {
    title: 'GPU rendering',
    description:
      'Urlbox offers GPU rendering on Ultra and above for sites that rely on WebGL, Canvas, or heavy 3D\u00a0scenes.'
  },
  {
    title: 'LLM\u2011powered screenshot\u00a0analysis',
    description:
      'Urlbox integrates with OpenAI, Anthropic, Google AI, and more. Analyze a screenshot with an LLM prompt in a single API call. Microlink does not have built\u2011in LLM\u00a0integration.'
  },
  {
    title: 'Screenshots sent to your own\u00a0bucket',
    description:
      'Urlbox saves renders straight to S3\u2011compatible storage, and documents Azure Blob and Google Cloud workflows too. Microlink returns the image in the API response and does not include native storage\u00a0upload.'
  },
  {
    title: 'Bulk screenshots from a\u00a0dashboard',
    description:
      'Urlbox’s CaptureDeck tool lets you upload CSVs or paste URL lists and download zip archives without writing code. For recurring captures, Urlbox documents Zapier-driven automation flows. Microlink is API\u2011first and does not have a bulk\u00a0dashboard.'
  },
  {
    title: 'SOC\u00a02 compliance',
    description:
      'Urlbox is SOC\u00a02 Type\u00a0II attested and publishes a Trust Center. Microlink does not hold a SOC\u00a02\u00a0attestation.'
  },
  {
    title: 'SVG or scrolling video\u00a0output',
    description:
      'Urlbox can output SVG images and record scrolling videos (WebM/MP4) of page content. Microlink records MP4 video of a page but does not produce SVG or scrolling video\u00a0captures.'
  }
]

export const META = {
  title: 'Urlbox Alternative for Better Cost Per Render',
  description: `Microlink vs Urlbox on cost per render: $${MICROLINK_PRICE_PER_1000} per 1,000 on ${PLAN_NAME} against $${COMPETITOR_PRICE_PER_1000} on Urlbox Hi-Fi, and ${SPEED.averageRatio}× faster on average in our benchmark.`
}

export const STRUCTURED = alternativeStructured({
  slug: 'urlbox',
  name: 'Urlbox Alternative for Better Cost Per Render |\u00a0Microlink',
  description: `Compare Microlink and Urlbox when cost per render and broader browser workflows matter. Microlink is ${SPEED.averageRatio}× faster on average in our benchmark, includes ${MICROLINK_REQUESTS} requests at $${PLAN_PRICE} on ${PLAN_NAME}, and covers screenshots, PDF generation, metadata extraction, and more in one\u00a0API.`,
  faqItems: FAQ_ITEMS
})

export const WHY_SWITCH = {
  caption: <>The usual reasons teams move from Urlbox to Microlink.</>,
  items: WHY_SWITCH_ITEMS
}

export const COMPARISON = {
  caption: (
    <>
      Both render with Chromium. The last rows are where Urlbox ships more: GPU,
      SVG, scrolling video, LLM analysis, bucket storage, bulk capture,
      no&#8209;code workflows and SOC&nbsp;2.
    </>
  ),
  columns: ['Microlink', 'Urlbox'],
  rows: COMPARISON_DATA,
  competitorKey: 'urlbox',
  lastVerified: LAST_VERIFIED
}

export const HONESTY = {
  title: (
    <>
      When <GradientText>Urlbox</GradientText> is the better&nbsp;pick.
    </>
  ),
  caption:
    'Urlbox goes further on GPU, SVG, scrolling video, LLM analysis, bucket storage, bulk capture, no\u2011code workflows and SOC\u00a02.',
  items: HONESTY_ITEMS
}
