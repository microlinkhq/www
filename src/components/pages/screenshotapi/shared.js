import React from 'react'

import { Link } from 'components/elements/Link'
import {
  GradientText,
  alternativeStructured,
  formatCheckedAt,
  toFaqQuestions
} from 'components/patterns/ProductStory'
import { CDN_EDGES } from 'helpers/cdn-edges'
import { FREE_PLAN_REQUESTS_PER_DAY } from 'helpers/free-tier'
import { formatNumber } from 'helpers/format-number'
import {
  planForVolume,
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
import {
  formatPerThousand,
  missing
} from 'components/patterns/ProductStory/price-comparison'
import { openSourceFaqItem } from 'components/patterns/ProductStory/alternative-open-source'
import { AlternativePricingTitle } from 'components/patterns/ProductStory/alternative-section'
import { colors } from 'theme'
import { benchmarkAgainst } from 'components/patterns/SpeedSection/screenshot-api-benchmark'

export const FREE_CREDITS = 100
const FREE_RATE_LIMIT = 10
const ESSENTIAL_PRICE = 15
const ESSENTIAL_VOLUME = 2000
const ESSENTIAL_RATE_LIMIT = 30
const STARTUP_PRICE = 39
const STARTUP_VOLUME = 10000
const STARTUP_RATE_LIMIT = 60
const STARTUP_OVERAGE_BLOCK = 650
export const GROWTH_PRICE = 69
export const GROWTH_VOLUME = 40000
export const GROWTH_RATE_LIMIT = 100
const GROWTH_OVERAGE_BLOCK = 1450
const GROWTH_MAX_CREDITS = 60000
const BUSINESS_PRICE = 199
const BUSINESS_VOLUME = 125000
const BUSINESS_RATE_LIMIT = 150
const OVERAGE_PRICE = 5
const DAYS_PER_MONTH = 30

export const PREMIUM_PROXY_CREDITS = 4
export const CAPTCHA_CREDITS = 3
const CHECKED_AT = '2026-11-18'

const PLAN = planForVolume(GROWTH_VOLUME)
const PLAN_PRICE = PLAN.monthlyPrice.USD
const MICROLINK_PER_THOUSAND = formatPerThousand(
  PLAN_PRICE,
  PLAN.reqsPerMonthTotal,
  'requests'
)
const GROWTH_PER_THOUSAND = formatPerThousand(
  GROWTH_PRICE,
  GROWTH_VOLUME,
  'credits'
)
const MICROLINK_FREE_MONTHLY = FREE_PLAN_REQUESTS_PER_DAY * DAYS_PER_MONTH

export const LAST_VERIFIED = formatCheckedAt(CHECKED_AT)

export const BENCHMARK_DATA = benchmarkAgainst('screenshotapi')

export const SPEED = benchmarkClaims(BENCHMARK_DATA, 'screenshotapi')

const extraCostOver = (price, volume) =>
  planForVolume(volume).monthlyPrice.USD - price
const planOffer = volume => {
  const { name, monthlyPrice, reqsPerMonth } = planForVolume(volume)
  return `${name} is $${monthlyPrice.USD}/month for ${reqsPerMonth} requests`
}
const GROWTH_EXTRA_COST = extraCostOver(GROWTH_PRICE, GROWTH_VOLUME)

const CENTS = 100
const THOUSAND = 1000

const overageLabel = block =>
  `$${(Math.round((OVERAGE_PRICE * CENTS * THOUSAND) / block) / CENTS).toFixed(
    2
  )} per ${formatNumber(THOUSAND)} extra\u00a0credits`

export const PRICE_COMPARISON = {
  title: (
    <AlternativePricingTitle
      lead='ScreenshotAPI costs less.'
      highlight={'Microlink covers\u00a0more.'}
    />
  ),
  caption: `Microlink\u00a0${PLAN.name} bills requests: ${
    PLAN.reqsPerMonth
  } for $${PLAN_PRICE}\u00a0per\u00a0month. ScreenshotAPI\u00a0Growth bills credits: ${formatNumber(
    GROWTH_VOLUME
  )} for $${GROWTH_PRICE}\u00a0per\u00a0month.`,
  microlink: {
    plan: PLAN,
    cta: 'alternative-screenshotapi:pricing',
    secondaryHref: '/screenshot',
    secondaryLabel: 'Explore the Screenshot API',
    items: ['Screenshots, PDF, metadata, previews, and remote\u00a0JS']
  },
  competitor: {
    name: 'ScreenshotAPI Growth',
    price: GROWTH_PRICE,
    quota: GROWTH_VOLUME,
    unit: 'credits',
    items: [
      `Free plan: ${FREE_CREDITS}\u00a0credits/month`,
      missing(`${GROWTH_RATE_LIMIT}\u00a0requests/minute cap`),
      `${overageLabel(GROWTH_OVERAGE_BLOCK)}, up to ${formatNumber(
        GROWTH_MAX_CREDITS
      )}\u00a0credits/month`,
      'Screenshots, PDF, scrolling video, bulk capture, and scraping',
      'MCP server plus Zapier, Make, and n8n workflows',
      'BYOB storage (S3, GCS, Azure, Wasabi)'
    ],
    source: 'https://www.screenshotapi.net/pricing',
    checkedAt: CHECKED_AT
  },
  note: `At ${formatNumber(
    GROWTH_VOLUME
  )} captures a month, ScreenshotAPI Growth costs $${GROWTH_EXTRA_COST} less than Microlink ${
    PLAN.name
  }. Microlink’s rate is lower only if you use most of its ${
    PLAN.reqsPerMonth
  } requests: ${MICROLINK_PER_THOUSAND} against ${GROWTH_PER_THOUSAND}. ScreenshotAPI adds bulk jobs, scheduled captures, and scrolling\u00a0video.`
}

export const CTA = {
  caption: 'Screenshots, PDF, metadata, previews, and remote JS under one key.',
  cta: 'alternative-screenshotapi:footer-cta',
  links: [
    { href: '/screenshot', label: 'Explore the Screenshot API' },
    { href: '/docs/guides/screenshot', label: 'Read the screenshot guide' }
  ]
}

export const FAQ_CAPTION =
  'Credits, rate limits, storage, and migration, from ScreenshotAPI’s public pricing and docs.'

const BEST_ALTERNATIVE_ANSWER =
  'Microlink is a full headless browser API that consolidates screenshots, PDF generation, metadata extraction, link previews, and remote JS execution in one API with one\u00a0key.'

export const FAQ_ITEMS = [
  {
    question: 'Is there a free ScreenshotAPI.net alternative?',
    text: `Yes. Microlink’s free tier gives you ${FREE_PLAN_REQUESTS_PER_DAY} requests/day, renews daily, no credit card, with proxy, headers and ttl, served from the same ${CDN_EDGES} edge network as paid plans. ScreenshotAPI also has a free plan: ${FREE_CREDITS} credits per month at ${FREE_RATE_LIMIT} requests/minute. Microlink’s free plan adds up to ${formatNumber(
      MICROLINK_FREE_MONTHLY
    )} requests in a ${DAYS_PER_MONTH}-day\u00a0month.`,
    answer: (
      <>
        <div>
          Yes. Microlink’s <Link href='/pricing'>free tier</Link> gives you{' '}
          {FREE_PLAN_REQUESTS_PER_DAY}&nbsp;requests/day, renews daily, no
          credit card, with proxy, headers and ttl, served from the same{' '}
          {CDN_EDGES} edge network as paid&nbsp;plans.
        </div>
        <div>
          ScreenshotAPI also has a free plan: {FREE_CREDITS}&nbsp;credits per
          month at {FREE_RATE_LIMIT}&nbsp;requests/minute. Microlink’s free plan
          adds up to {formatNumber(MICROLINK_FREE_MONTHLY)} requests in a{' '}
          {DAYS_PER_MONTH}-day&nbsp;month.
        </div>
      </>
    )
  },
  {
    question: 'What is the best alternative to ScreenshotAPI?',
    text: `${BEST_ALTERNATIVE_ANSWER} For a side-by-side of six options, see the best screenshot APIs in 2026.`,
    answer: (
      <div>
        {BEST_ALTERNATIVE_ANSWER} For a side-by-side of six options, see{' '}
        <Link href='/blog/best-screenshot-apis'>
          the best screenshot APIs in 2026
        </Link>
        .
      </div>
    )
  },
  {
    question:
      'Does Microlink produce the same screenshot quality as ScreenshotAPI?',
    text: `Both use Chromium under the hood. In our ${SPEED.run} benchmark Microlink was ${SPEED.averageRatio}× faster on average (up to ${SPEED.widestGap.ratio}× faster on ${SPEED.widestGap.host}). ScreenshotAPI also produces good results and supports retina 2× captures up to 5K resolution for pixel\u2011dense\u00a0output.`
  },
  {
    question: 'How do I migrate from ScreenshotAPI to Microlink?',
    text: 'ScreenshotAPI sends GET requests with query params: token, url, width, height, output, full_page. Microlink accepts the same concepts under its own parameter names. Change the host and the key, and most integrations keep working. The screenshot docs cover every parameter with examples. Paste your existing code into any LLM and ask it to migrate to Microlink. Or email hello@microlink.io and we’ll help\u00a0directly.',
    answer: (
      <>
        <div>
          ScreenshotAPI sends GET requests with query params: <i>token</i>,{' '}
          <i>url</i>, <i>width</i>, <i>height</i>, <i>output</i>,{' '}
          <i>full_page</i>. Microlink accepts the same concepts under its own
          parameter names. Change the host and the key, and most integrations
          keep working. The{' '}
          <Link href='/docs/guides/screenshot'>screenshot docs</Link> cover
          every parameter with&nbsp;examples.
        </div>
        <div>
          Paste your existing code into any LLM and ask it to migrate to
          Microlink. Or email{' '}
          <Link href='mailto:hello@microlink.io'>hello@microlink.io</Link> and
          we’ll help&nbsp;directly.
        </div>
      </>
    )
  },
  {
    question: 'Does Microlink do more than screenshots?',
    text: 'Yes. One API key gives you screenshots, PDF generation, Open Graph and metadata extraction, link previews (via the React/Vue/JS SDK), remote JavaScript execution, and Lighthouse audits. ScreenshotAPI already handles screenshots, PDFs, scrolling video, bulk capture, and text, HTML, and Markdown extraction, but metadata extraction, link previews, and remote JS still sit outside its core\u00a0surface.'
  },
  {
    question: 'What output formats does Microlink support?',
    text: 'PNG, JPEG and WebP for still screenshots, MP4 video for animated captures, and PDF generation, all from the same API\u00a0endpoint.'
  },
  {
    question: 'Can I use the screenshot API without a server?',
    text: 'Yes. Microlink’s embed mode returns a direct image URL you can put in an img tag, CSS background-image, or Markdown with no backend or storage layer\u00a0needed.'
  },
  openSourceFaqItem({
    license: 'MIT\u2011licensed on GitHub',
    mqlDescription: 'query language',
    closedSource:
      'ScreenshotAPI is closed-source. There is no way to inspect the code that handles your\u00a0URLs.'
  }),
  {
    question: 'How does ScreenshotAPI pricing compare to Microlink?',
    text: `ScreenshotAPI sells credits: Essential is $${ESSENTIAL_PRICE}/month for ${formatNumber(
      ESSENTIAL_VOLUME
    )}, Startup $${STARTUP_PRICE} for ${formatNumber(
      STARTUP_VOLUME
    )}, Growth $${GROWTH_PRICE} for ${formatNumber(
      GROWTH_VOLUME
    )}, and Business $${BUSINESS_PRICE} for ${formatNumber(
      BUSINESS_VOLUME
    )}. Overage starts at ${overageLabel(
      STARTUP_OVERAGE_BLOCK
    )} on Startup, and premium proxies (+${PREMIUM_PROXY_CREDITS}) or the CAPTCHA solver (+${CAPTCHA_CREDITS}) spend extra credits per request. On Microlink, ${planOffer(
      ESSENTIAL_VOLUME
    )}, ${planOffer(STARTUP_VOLUME)}, and ${planOffer(
      GROWTH_VOLUME
    )} (${MICROLINK_PER_THOUSAND}), with no per\u2011minute rate limit. ScreenshotAPI costs less at every one of those volumes: $${extraCostOver(
      ESSENTIAL_PRICE,
      ESSENTIAL_VOLUME
    )} a month at Essential, $${extraCostOver(
      STARTUP_PRICE,
      STARTUP_VOLUME
    )} at Startup, $${GROWTH_EXTRA_COST} at Growth, and $${extraCostOver(
      BUSINESS_PRICE,
      BUSINESS_VOLUME
    )} at Business. What the higher price adds is metadata, link previews, and remote JS on the same\u00a0key.`
  },
  {
    question: 'Does Microlink throttle requests?',
    text: `There is no per-minute rate limit on paid plans. They run ${PAID_CONCURRENCY}, up to your monthly quota. ScreenshotAPI enforces a rate limit on every plan: ${FREE_RATE_LIMIT} requests/minute on Free, ${ESSENTIAL_RATE_LIMIT} on Essential, ${STARTUP_RATE_LIMIT} on Startup, ${GROWTH_RATE_LIMIT} on Growth, and ${BUSINESS_RATE_LIMIT} on Business. That cap can bottleneck batch jobs or high-traffic embed\u00a0workflows.`
  },
  {
    question: 'How does Microlink handle cookie banners and ads?',
    text: 'Both Microlink and ScreenshotAPI block ads and remove cookie banners. ScreenshotAPI gives you 15+ resource-type toggles: block JS, stylesheets, fonts, XHR, fetch, WebSockets, and more, individually. Microlink uses the adblock parameter and custom CSS/JS injection to dismiss consent dialogs before\u00a0capture.',
    answer: (
      <div>
        Both Microlink and ScreenshotAPI block ads and remove cookie banners.
        ScreenshotAPI gives you 15+ resource&#8209;type toggles: block JS,
        stylesheets, fonts, XHR, fetch, WebSockets, and more, individually.
        Microlink uses the{' '}
        <Link href='/docs/api/parameters/adblock'>adblock</Link> parameter and
        custom CSS/JS injection to dismiss consent dialogs before&nbsp;capture.
      </div>
    )
  },
  {
    question: 'What SLA does Microlink offer?',
    text: `Microlink commits to 99.9% uptime on paid plans. Requests are served from ${CDN_EDGES} Cloudflare edge nodes, so latency stays low regardless of where your users are located. ScreenshotAPI runs on Google Cloud Platform and does not publish a formal SLA or CDN edge\u00a0distribution.`
  }
]

const MONTHLY_SCREENSHOTS = 100000

const MS_PER_HOUR = 3600000

const MS_SAVED_PER_REQUEST =
  BENCHMARK_DATA.results.screenshotapi.summary.avgColdDuration -
  BENCHMARK_DATA.results.microlink.summary.avgColdDuration

const HOURS_RECOVERED = Math.round(
  (MONTHLY_SCREENSHOTS * MS_SAVED_PER_REQUEST) / MS_PER_HOUR
)

export const SERVICE_COLORS = {
  microlink: colors.red6,
  screenshotapi: colors.gray5
}

const COMPARISON_DATA = [
  {
    feature: 'Free\u00a0plan',
    microlink: `${FREE_PLAN_REQUESTS_PER_DAY}/day, renews\u00a0daily`,
    screenshotapi: `${FREE_CREDITS} credits/month`
  },
  {
    feature: 'Rate\u00a0limit',
    microlink: `No per\u2011minute limit on paid\u00a0plans; ${PAID_CONCURRENCY_SPAN} at\u00a0a\u00a0time`,
    screenshotapi: `${GROWTH_RATE_LIMIT}/min on\u00a0Growth`
  },
  { feature: 'PDF\u00a0generation', microlink: true, screenshotapi: true },
  {
    feature: 'Device emulation\u00a0presets',
    note: 'ScreenshotAPI emulates devices through a custom user_agent string, with no named\u00a0presets.',
    microlink: true,
    screenshotapi: false
  },
  {
    feature: 'Wait for\u00a0selector',
    note: 'ScreenshotAPI waits on a page event (load, networkidle) or a fixed\u00a0delay.',
    microlink: true,
    screenshotapi: false
  },
  {
    feature: SCREENSHOT_PROXY_FEATURE,
    note: `${SCREENSHOT_PROXY_NOTE} ScreenshotAPI includes classic proxies from Essential up, opted in per request. Premium proxies cost +${PREMIUM_PROXY_CREDITS}\u00a0credits.`,
    microlink: true,
    screenshotapi: true
  },
  {
    feature: 'Proxy\u00a0geolocation',
    note: `Microlink proxy.location takes any of ${PROXY_LOCATION_COUNTRIES} ISO country codes on every API key, free\u00a0included.`,
    microlink: `${PROXY_LOCATION_COUNTRIES}\u00a0countries`,
    screenshotapi: true
  },
  {
    feature: 'Antibot and CAPTCHA (30+\u00a0providers)',
    note: `ScreenshotAPI offers basic stealth mode on every plan and a CAPTCHA solver on Growth and Business (+${CAPTCHA_CREDITS}\u00a0credits).`,
    microlink: true,
    screenshotapi: false
  },
  {
    feature: 'Metadata\u00a0extraction',
    microlink: true,
    screenshotapi: false
  },
  {
    feature: 'Link\u00a0previews',
    note: (
      <>
        <Link href='/link-preview'>Link preview API</Link> returns the oEmbed
        iframe, card fields, and media in one&nbsp;call.
      </>
    ),
    microlink: true,
    screenshotapi: false
  },
  {
    feature: 'Remote JS execution (return\u00a0values)',
    microlink: true,
    screenshotapi: false
  },
  {
    feature: 'Lighthouse audits and tech\u00a0detection',
    microlink: true,
    screenshotapi: false
  },
  {
    feature: 'Browser chrome\u00a0overlay',
    microlink: true,
    screenshotapi: false
  },
  {
    feature: `${CDN_EDGES} CDN edge\u00a0nodes`,
    microlink: true,
    screenshotapi: false
  },
  {
    feature: 'Open\u2011source core\u00a0(MIT)',
    microlink: true,
    screenshotapi: false
  },
  {
    feature: 'Bulk screenshots\u00a0(JSON/CSV)',
    microlink: false,
    screenshotapi: true
  },
  {
    feature: 'BYOB storage\u00a0(S3/GCS/Azure/Wasabi)',
    microlink: false,
    screenshotapi: true
  },
  {
    feature: 'Scrolling video capture\u00a0(WebM/MP4/GIF)',
    microlink: false,
    screenshotapi: true
  },
  {
    feature: 'Granular resource blocking (15+\u00a0toggles)',
    microlink: 'Partial',
    screenshotapi: true
  },
  {
    feature: 'Scheduled and no\u2011code workflows (Zapier, Make,\u00a0n8n)',
    microlink: 'Partial',
    screenshotapi: true,
    note: 'ScreenshotAPI publishes a scheduling surface and official automation guides for Zapier, Make, and\u00a0n8n.'
  }
]

const WHY_SWITCH_ITEMS = [
  {
    number: '01',
    title: 'Latency compounds at\u00a0scale',
    description: (
      <>
        At {formatNumber(MONTHLY_SCREENSHOTS)} screenshots/month,{' '}
        <b>{formatDuration(MS_SAVED_PER_REQUEST)} saved per request</b> adds up
        to <b>{HOURS_RECOVERED}&nbsp;hours</b> of recovered pipeline time.
        Microlink is <b>{SPEED.averageRatio}&times; faster on average</b>, and
        up to {SPEED.widestGap.ratio}&times; faster on&nbsp;
        {SPEED.widestGap.host}.
      </>
    )
  },
  {
    number: '02',
    title: 'Screenshot, PDF, metadata, previews, and remote\u00a0JS',
    description: (
      <>
        Screenshots, PDFs, metadata extraction, link previews, and remote JS
        from <b>one integration</b> under one API&nbsp;key.
      </>
    )
  },
  {
    number: '03',
    title: 'No per\u2011minute rate\u00a0limit',
    description: (
      <>
        ScreenshotAPI Growth stops at{' '}
        <b>{GROWTH_RATE_LIMIT}&nbsp;requests/minute</b> and Business at{' '}
        {BUSINESS_RATE_LIMIT}. Microlink has{' '}
        <b>no per-minute rate limit on paid plans</b>, which run{' '}
        {PAID_CONCURRENCY}.
      </>
    )
  },
  {
    number: '04',
    title: 'Open\u2011source core\u00a0(MIT)',
    description: (
      <>
        Metascraper, MQL, and Browserless are <b>MIT-licensed</b> on GitHub.
        Read the core engine, fork it, or self&#8209;host it. ScreenshotAPI is
        closed&nbsp;source.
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
        price. ScreenshotAPI also has proxies you opt into per request, and its
        premium proxies cost +{PREMIUM_PROXY_CREDITS}&nbsp;credits.
      </>
    )
  },
  {
    number: '06',
    title: 'Browser frames from one\u00a0parameter',
    description: (
      <>
        Set <b>screenshot.overlay</b> and the capture comes back inside a light
        or dark browser window, on a gradient or image background of your
        choice. No design tool in&nbsp;between.
      </>
    )
  }
]

const HONESTY_ITEMS = [
  {
    title: 'Scheduled screenshot\u00a0workflows',
    description:
      'ScreenshotAPI has a dedicated scheduling surface and publishes official automation guides for Zapier, Make, and n8n. Microlink handles on\u2011demand captures and does not include a built-in scheduler.'
  },
  {
    title: 'Bulk URL\u00a0processing',
    description:
      'ScreenshotAPI accepts JSON payloads or CSV uploads for batch jobs, with pause, resume, and cancel controls, plus an email notification when the run finishes. Microlink does not have native bulk\u00a0processing.'
  },
  {
    title: 'Page-scroll video\u00a0output',
    description:
      'ScreenshotAPI records a scrolling page as WebM, MP4, or GIF with configurable speed, direction, and duration across multiple viewports. Microlink does not produce scrolling video\u00a0captures.'
  },
  {
    title: 'Fine-grained resource\u00a0control',
    description:
      'ScreenshotAPI lets you block JS, stylesheets, images, fonts, XHR, fetch, WebSockets, and more, each with its own toggle. Microlink covers ad blocking and CSS\u2011selector hiding but not per\u2011resource\u2011type\u00a0controls.'
  },
  {
    title: 'Zapier, Make, or n8n\u00a0integrations',
    description: (
      <>
        ScreenshotAPI publishes official integrations and workflow guides for
        Zapier, Make, n8n, Google Sheets, viaSocket, and Slack. Microlink has
        fewer <Link href='/integrations'>no‑code connectors</Link>&nbsp;today.
      </>
    )
  },
  {
    title: 'Screenshots sent to your own\u00a0bucket',
    description:
      'ScreenshotAPI supports BYOB storage integrations for Amazon S3, Google Cloud Storage, Azure Blob, and Wasabi. Microlink returns the image in the API response and does not include native storage\u00a0upload.'
  }
]

const joinLastTwoWords = text => text.replace(/ (\S+)$/, '\u00a0$1')

export const FAQ_QUESTIONS = toFaqQuestions(FAQ_ITEMS).map(item => ({
  ...item,
  question: joinLastTwoWords(item.question)
}))

export const META = {
  title: 'ScreenshotAPI Alternative for Metadata, Previews, and More',
  description: `Microlink vs ScreenshotAPI: Microlink adds metadata, link previews, and remote JS to screenshots and PDFs, and was ${SPEED.averageRatio}× faster on average in our benchmark.`
}

export const STRUCTURED = alternativeStructured({
  slug: 'screenshotapi',
  name: 'ScreenshotAPI Alternative for Metadata, Previews, and More |\u00a0Microlink',
  description: `Compare Microlink and ScreenshotAPI when you want screenshots, PDFs, bulk capture, and scraping plus richer browser outputs. Microlink was ${SPEED.averageRatio}× faster on average in our benchmark and adds metadata extraction, link previews, and remote JS in one API.`,
  faqItems: FAQ_ITEMS
})

export const WHY_SWITCH = {
  caption: <>The usual reasons teams move from ScreenshotAPI to Microlink.</>,
  items: WHY_SWITCH_ITEMS
}

export const COMPARISON = {
  caption: (
    <>
      ScreenshotAPI facts come from its public docs and pricing page, including
      the rows where it does more.
    </>
  ),
  columns: ['Microlink', 'ScreenshotAPI'],
  rows: COMPARISON_DATA,
  competitorKey: 'screenshotapi',
  lastVerified: LAST_VERIFIED
}

export const HONESTY = {
  title: (
    <>
      When <GradientText>ScreenshotAPI</GradientText> is the better&nbsp;pick.
    </>
  ),
  caption:
    'ScreenshotAPI costs less at every plan volume we compared, and is built around screenshot pipelines. These are the jobs where its extras\u00a0matter.',
  items: HONESTY_ITEMS
}
