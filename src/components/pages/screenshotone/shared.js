import React from 'react'

import { Link } from 'components/elements/Link'
import {
  GradientText,
  alternativeStructured,
  formatCheckedAt
} from 'components/patterns/ProductStory'
import {
  formatPerThousand,
  formatPrice,
  missing
} from 'components/patterns/ProductStory/price-comparison'
import { openSourceFaqItem } from 'components/patterns/ProductStory/alternative-open-source'
import { AlternativePricingTitle } from 'components/patterns/ProductStory/alternative-section'
import { CDN_EDGES } from 'helpers/cdn-edges'
import { FREE_PLAN_REQUESTS_PER_DAY } from 'helpers/free-tier'
import { formatNumber } from 'helpers/format-number'
import {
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

const COMPETITOR_PRICE = 79
const COMPETITOR_VOLUME = 10000
const COMPETITOR_SCALE_PRICE = 259
const COMPETITOR_SCALE_VOLUME = 50000
export const COMPETITOR_RATE_LIMIT = 80
const COMPETITOR_OVERAGE = 0.006
export const COMPETITOR_FREE_VOLUME = 100
const THOUSAND = 1000
const CENTS = 100
const PLAN = planForVolume(COMPETITOR_VOLUME)
const PLAN_PRICE = PLAN.monthlyPrice.USD
const SCALE_PLAN = planForVolume(COMPETITOR_SCALE_VOLUME)
const SCALE_PLAN_PRICE = SCALE_PLAN.monthlyPrice.USD
const PRICE_SAVING = Math.round((1 - PLAN_PRICE / COMPETITOR_PRICE) * 100)

const MICROLINK_PRICE_LABEL = formatPrice(PLAN_PRICE)
const MICROLINK_VOLUME_LABEL = PLAN.reqsPerMonth
const SCALE_SAVING_LABEL = formatPrice(
  SCALE_PLAN_PRICE - COMPETITOR_SCALE_PRICE
)
export const COMPETITOR_PRICE_LABEL = formatPrice(COMPETITOR_PRICE)
export const COMPETITOR_VOLUME_LABEL = formatNumber(COMPETITOR_VOLUME)
export const COMPETITOR_SCALE_PRICE_LABEL = formatPrice(COMPETITOR_SCALE_PRICE)
export const COMPETITOR_SCALE_VOLUME_LABEL = formatNumber(
  COMPETITOR_SCALE_VOLUME
)

const CHECKED_AT = '2026-11-18'
export const LAST_VERIFIED = formatCheckedAt(CHECKED_AT)

const EXTRA_MONTHLY_COST_LABEL = formatPrice(COMPETITOR_PRICE - PLAN_PRICE)
const OVERAGE_LABEL = `${formatPrice(
  Math.round(COMPETITOR_OVERAGE * THOUSAND * CENTS) / CENTS
)} per ${formatNumber(THOUSAND)} extra\u00a0screenshots`

const COMPETITOR_PER_THOUSAND_LABEL = formatPerThousand(
  COMPETITOR_PRICE,
  COMPETITOR_VOLUME,
  'screenshots'
)
const MICROLINK_PER_THOUSAND_LABEL = `$${pricePerThousand(PLAN, 'USD')}`

export const PRICE_COMPARISON = {
  title: (
    <AlternativePricingTitle
      lead='Same volume.'
      highlight={'Lower\u00a0price.'}
    />
  ),
  caption: `Microlink\u00a0${PLAN.name} bills requests: ${MICROLINK_VOLUME_LABEL} for ${MICROLINK_PRICE_LABEL}\u00a0per\u00a0month. ScreenshotOne\u00a0Growth bills screenshots: ${COMPETITOR_VOLUME_LABEL} for ${COMPETITOR_PRICE_LABEL}\u00a0per\u00a0month.`,
  microlink: {
    plan: PLAN,
    cta: 'alternative-screenshotone:pricing',
    secondaryHref: '/screenshot',
    secondaryLabel: 'Explore the Screenshot API',
    items: ['Screenshots, PDF, metadata, previews, and remote\u00a0JS']
  },
  competitor: {
    name: 'ScreenshotOne Growth',
    price: COMPETITOR_PRICE,
    quota: COMPETITOR_VOLUME,
    unit: 'screenshots',
    items: [
      `Free plan: ${COMPETITOR_FREE_VOLUME}\u00a0screenshots/month`,
      missing(`${COMPETITOR_RATE_LIMIT}\u00a0requests/minute cap`),
      OVERAGE_LABEL,
      'PDF, scrolling screenshots, and video output',
      'Choose the IP location',
      'S3 upload and webhooks'
    ],
    source: 'https://screenshotone.com/pricing/',
    checkedAt: CHECKED_AT
  },
  note: `For the same volume, ScreenshotOne Growth costs ${EXTRA_MONTHLY_COST_LABEL} more per month: ${COMPETITOR_PER_THOUSAND_LABEL} against ${MICROLINK_PER_THOUSAND_LABEL} on Microlink ${PLAN.name}. At ${COMPETITOR_SCALE_VOLUME_LABEL}, ScreenshotOne Scale costs ${SCALE_SAVING_LABEL} less than Microlink\u00a0${SCALE_PLAN.name}.`
}

export const BENCHMARK_DATA = benchmarkAgainst('screenshotone')

export const SPEED = benchmarkClaims(BENCHMARK_DATA, 'screenshotone')

export const CTA = {
  caption: `${SPEED.averageRatio}× faster on average in our benchmark, at ${MICROLINK_PRICE_LABEL} a month for ${MICROLINK_VOLUME_LABEL} requests. Point one ScreenshotOne request at the Screenshot API and compare the\u00a0result.`,
  cta: 'alternative-screenshotone:footer-cta',
  links: [
    { href: '/screenshot', label: 'Explore the Screenshot API' },
    { href: '/docs/guides/screenshot', label: 'Read the screenshot guide' }
  ]
}

export const FAQ_CAPTION =
  'Free tiers, rate limits, pricing and what a move from ScreenshotOne takes.'

const SPEED_ANSWER = `Both services produce high-quality screenshots using Chromium. In our ${SPEED.run} cold-start benchmark, Microlink was ${SPEED.averageRatio}× faster on average. ScreenshotOne delivers good quality too, with optional GPU rendering on its Scale plan for WebGL-heavy\u00a0sites.`

export const FAQ_ITEMS = [
  {
    question: 'Is there a free ScreenshotOne alternative?',
    text: `Yes. Microlink’s free tier includes ${FREE_PLAN_REQUESTS_PER_DAY} requests/day, renews daily, no credit card, with proxy, headers and ttl, served from the same ${CDN_EDGES} edge network as paid plans. ScreenshotOne’s free tier is ${COMPETITOR_FREE_VOLUME} screenshots per\u00a0month.`,
    answer: (
      <>
        <div>
          Yes. Microlink’s <Link href='/pricing'>free&nbsp;tier</Link> includes{' '}
          {FREE_PLAN_REQUESTS_PER_DAY}&nbsp;requests/day, renews daily, no
          credit card, with proxy, headers and ttl, served from the same{' '}
          {CDN_EDGES} edge network as paid&nbsp;plans.
        </div>
        <div>
          ScreenshotOne’s free tier is {COMPETITOR_FREE_VOLUME}&nbsp;screenshots
          per&nbsp;month.
        </div>
      </>
    )
  },
  {
    question:
      'How does Microlink compare to ScreenshotOne for screenshot speed and quality?',
    text: `${SPEED_ANSWER} Our screenshot API comparison puts both next to four other providers.`,
    answer: (
      <div>
        {SPEED_ANSWER} Our{' '}
        <Link href='/blog/best-screenshot-apis'>screenshot API comparison</Link>{' '}
        puts both next to four other providers.
      </div>
    )
  },
  {
    question: 'Can I migrate from ScreenshotOne to Microlink easily?',
    text: 'Yes. Microlink’s screenshot API accepts similar parameters (URL, viewport, format, full-page, selectors). Most migrations involve updating the API endpoint and key. The screenshot docs include examples for every parameter. Ask your favorite LLM client to migrate your code, or contact hello@microlink.io if you need help\u00a0migrating.',
    answer: (
      <>
        <div>
          Yes. Microlink’s screenshot API accepts similar parameters (URL,
          viewport, format, full-page, selectors). Most migrations involve
          updating the API endpoint and key. The{' '}
          <Link href='/docs/guides/screenshot'>screenshot&nbsp;docs</Link>{' '}
          include examples for every&nbsp;parameter.
        </div>
        <div>
          Ask your favorite LLM client to migrate your code, or contact{' '}
          <Link href='mailto:hello@microlink.io'>hello@microlink.io</Link> if
          you need help&nbsp;migrating.
        </div>
      </>
    )
  },
  {
    question:
      'What do you get besides speed when switching from ScreenshotOne?',
    text: 'With Microlink, one API key and one integration gives you screenshots, PDF generation, metadata/Open Graph extraction, link previews, remote JavaScript execution, and Lighthouse\u00a0audits.'
  },
  openSourceFaqItem({
    license: 'MIT-licensed and available on GitHub',
    closedSource:
      'ScreenshotOne is closed-source. There is no way to inspect or audit the engine processing your\u00a0requests.'
  }),
  {
    question: 'How much does ScreenshotOne cost compared to Microlink?',
    text: `ScreenshotOne’s recommended plan is $${COMPETITOR_PRICE}/month for ${formatNumber(
      COMPETITOR_VOLUME
    )} screenshots, capped at ${COMPETITOR_RATE_LIMIT} requests/minute. Microlink ${
      PLAN.name
    } is ${MICROLINK_PRICE_LABEL}/month for ${MICROLINK_VOLUME_LABEL} requests, ${PRICE_SAVING}% less for the same volume, with no per-minute rate limit on paid plans. At ${COMPETITOR_SCALE_VOLUME_LABEL} screenshots ScreenshotOne costs less: Scale is ${COMPETITOR_SCALE_PRICE_LABEL}, and Microlink ${
      SCALE_PLAN.name
    } is ${formatPrice(SCALE_PLAN_PRICE)} for ${
      SCALE_PLAN.reqsPerMonth
    }\u00a0requests.`
  },
  {
    question: 'Does Microlink have rate limits?',
    text: `There is no per-minute rate limit on paid plans. They run ${PAID_CONCURRENCY}, up to your monthly request quota. ScreenshotOne enforces a per-minute rate limit (${COMPETITOR_RATE_LIMIT} requests/minute on the $${COMPETITOR_PRICE} plan), which can bottleneck batch pipelines or high-traffic embed\u00a0scenarios.`
  },
  {
    question: 'How does Microlink handle sites with cookie banners or ads?',
    text: 'Both Microlink and ScreenshotOne support ad blocking and cookie banner removal. In Microlink you enable them with the adblock parameter and custom CSS/JS injection to dismiss consent dialogs before the screenshot is\u00a0taken.',
    answer: (
      <div>
        Both Microlink and ScreenshotOne support ad blocking and cookie banner
        removal. In Microlink you enable them with{' '}
        <Link href='/docs/api/parameters/adblock'>adblock</Link> and custom
        CSS/JS injection to dismiss consent dialogs before the screenshot
        is&nbsp;taken.
      </div>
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
  BENCHMARK_DATA.results.screenshotone.summary.avgColdDuration -
  BENCHMARK_DATA.results.microlink.summary.avgColdDuration

const SAVED_HOURS_PER_MONTH = Math.round(
  (MONTHLY_SCREENSHOTS * SAVED_MS_PER_REQUEST) / MS_PER_HOUR
)

export const SERVICE_COLORS = {
  microlink: colors.red6,
  screenshotone: colors.gray5
}

const COMPARISON_DATA = [
  {
    feature: 'Free\u00a0plan',
    microlink: `${FREE_PLAN_REQUESTS_PER_DAY}/day, renews\u00a0daily`,
    screenshotone: `${COMPETITOR_FREE_VOLUME}/month`
  },
  {
    feature: 'Rate\u00a0limit',
    microlink: `No per\u2011minute limit on paid\u00a0plans; ${PAID_CONCURRENCY_SPAN} at\u00a0a\u00a0time`,
    screenshotone: `${COMPETITOR_RATE_LIMIT}/min on\u00a0Growth`
  },
  { feature: 'PDF\u00a0generation', microlink: true, screenshotone: true },
  { feature: 'Video\u00a0output', microlink: true, screenshotone: 'Growth+' },
  {
    feature: 'Animated GIF\u00a0output',
    microlink: false,
    screenshotone: true
  },
  {
    feature: SCREENSHOT_PROXY_FEATURE,
    microlink: true,
    screenshotone: true,
    note: `${SCREENSHOT_PROXY_NOTE} ScreenshotOne routes IP location through datacenter proxies on Growth and\u00a0Scale.`
  },
  {
    feature: 'Proxy\u00a0geolocation',
    microlink: `${PROXY_LOCATION_COUNTRIES}\u00a0countries`,
    screenshotone: 'Growth+',
    note: `Microlink proxy.location takes any of ${PROXY_LOCATION_COUNTRIES} ISO country codes on every API key, free included. ScreenshotOne lists IP location controls from the Growth plan\u00a0upward.`
  },
  {
    feature: 'Antibot and CAPTCHA (30+\u00a0providers)',
    microlink: true,
    screenshotone: false
  },
  {
    feature: 'Metadata\u00a0extraction',
    microlink: true,
    screenshotone: true,
    note: 'ScreenshotOne returns Open Graph, title, icon and font metadata with the\u00a0capture.'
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
    screenshotone: false
  },
  {
    feature: 'Remote JS\u00a0execution',
    microlink: true,
    screenshotone: false
  },
  {
    feature: 'Browser chrome\u00a0overlay',
    microlink: true,
    screenshotone: false
  },
  {
    feature: 'Open\u2011source core\u00a0(MIT)',
    microlink: true,
    screenshotone: false
  },
  {
    feature: 'Async +\u00a0webhooks',
    microlink: true,
    screenshotone: true,
    note: (
      <>
        Microlink runs a request in the background with{' '}
        <Link href='/docs/api/parameters/detach'>detach</Link> and posts the
        result to a signed webhook, which needs an API&nbsp;key.
      </>
    )
  },
  {
    feature: 'GPU\u00a0rendering',
    microlink: false,
    screenshotone: 'Scale',
    note: 'ScreenshotOne lists GPU rendering on its Scale\u00a0plan.'
  },
  {
    feature: 'No\u2011code integrations (Zapier,\u00a0Make\u2026)',
    microlink: 'Partial',
    screenshotone: true
  },
  { feature: 'S3 direct\u00a0upload', microlink: false, screenshotone: true },
  { feature: 'Bulk\u00a0screenshots', microlink: false, screenshotone: true },
  {
    feature: 'OpenAI Vision\u00a0integration',
    microlink: false,
    screenshotone: true
  },
  {
    feature: 'Team organizations /\u00a0roles',
    microlink: false,
    screenshotone: true
  }
]

const WHY_SWITCH_ITEMS = [
  {
    number: '01',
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
    number: '02',
    title: 'Screenshot, PDF, metadata, previews, and remote\u00a0JS',
    description: (
      <>
        Microlink handles screenshots, PDFs, metadata extraction, link previews,
        and remote JS in <b>a single integration</b> under one API&nbsp;key.
      </>
    )
  },
  {
    number: '03',
    title: `${PRICE_SAVING}% less at ${COMPETITOR_VOLUME_LABEL} a\u00a0month`,
    description: (
      <>
        ScreenshotOne{'\u2019'}s recommended plan: {COMPETITOR_VOLUME_LABEL}{' '}
        screenshots for <b>{COMPETITOR_PRICE_LABEL}/month</b>. Microlink{' '}
        {PLAN.name}:{' '}
        <b>
          {MICROLINK_VOLUME_LABEL} requests for {MICROLINK_PRICE_LABEL}
        </b>
        . One size up, ScreenshotOne costs less: {COMPETITOR_SCALE_PRICE_LABEL}{' '}
        for {COMPETITOR_SCALE_VOLUME_LABEL} screenshots, against{' '}
        {formatPrice(SCALE_PLAN_PRICE)} for {SCALE_PLAN.reqsPerMonth} requests
        on Microlink&nbsp;{SCALE_PLAN.name}.
      </>
    )
  },
  {
    number: '04',
    title: 'Open\u2011source core\u00a0(MIT)',
    description: (
      <>
        Metascraper, MQL, and Browserless are <b>MIT&#8209;licensed</b> on
        GitHub. Read the core engine, fork it, or self&#8209;host&nbsp;it.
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
        price.
      </>
    )
  },
  {
    number: '06',
    title: 'Presentation\u2011ready screenshots in one\u00a0call',
    description: (
      <>
        <b>screenshot.overlay</b> wraps any capture in a browser chrome frame
        with a custom gradient or image background.{' '}
        <b>Marketing&#8209;ready visuals</b> come straight from the&nbsp;API.
      </>
    )
  }
]

const HONESTY_ITEMS = [
  {
    title: 'S3 direct\u00a0upload',
    description:
      'ScreenshotOne can upload screenshots directly to S3\u2011compatible storage. Microlink can notify you by webhook when a capture is done, but does not have native S3\u00a0upload.'
  },
  {
    title: 'GPU rendering',
    description:
      'ScreenshotOne lists GPU rendering on its Scale plan for sites that rely on WebGL or heavy canvas\u00a0operations.'
  },
  {
    title: 'Built\u2011in OpenAI Vision\u00a0analysis',
    description:
      'ScreenshotOne integrates with vision models natively: capture and analyze a screenshot in one API call. Microlink does not have this\u00a0integration.'
  },
  {
    title: 'No\u2011code integrations',
    description: (
      <>
        ScreenshotOne publishes official integrations for Make, Zapier, n8n,
        Bubble, and Clay. Microlink has fewer{' '}
        <Link href='/integrations'>no‑code connectors</Link>&nbsp;today.
      </>
    )
  },
  {
    title: 'Team access\u00a0control',
    description:
      'ScreenshotOne supports organizations with role\u2011based access. Microlink does not have a team/organization\u00a0feature.'
  },
  {
    title: 'Bulk\u00a0screenshots',
    description:
      'ScreenshotOne captures a list of URLs in one bulk request. Microlink captures one URL per\u00a0request.'
  }
]

export const META = {
  title: 'ScreenshotOne Alternative for Faster Cold Starts',
  description: `Microlink is ${SPEED.averageRatio}× faster on average than ScreenshotOne in our benchmark, with screenshots, PDF, metadata, and link previews in one API.`
}

export const STRUCTURED = alternativeStructured({
  slug: 'screenshotone',
  name: 'ScreenshotOne Alternative for Faster Cold Starts |\u00a0Microlink',
  description: `Compare Microlink and ScreenshotOne for latency-sensitive screenshot workloads. Microlink is ${SPEED.averageRatio}× faster on average (up to ${SPEED.widestGap.ratio}× faster on ${SPEED.widestGap.host}) while also covering PDF generation, metadata extraction, and more in one API.`,
  faqItems: FAQ_ITEMS
})

export const WHY_SWITCH = {
  caption: <>The usual reasons teams move from ScreenshotOne to Microlink.</>,
  items: WHY_SWITCH_ITEMS
}

export const COMPARISON = {
  caption: (
    <>
      Microlink leads on price at {COMPETITOR_VOLUME_LABEL} captures, antibot
      and open source. The last rows are where ScreenshotOne ships more: GPU,
      no&#8209;code, S3 upload, bulk jobs, OpenAI Vision and team&nbsp;roles.
    </>
  ),
  columns: ['Microlink', 'ScreenshotOne'],
  rows: COMPARISON_DATA,
  competitorKey: 'screenshotone',
  lastVerified: LAST_VERIFIED
}

export const HONESTY = {
  title: (
    <>
      When <GradientText>ScreenshotOne</GradientText> is the better&nbsp;pick.
    </>
  ),
  caption: `ScreenshotOne costs less at ${COMPETITOR_SCALE_VOLUME_LABEL} screenshots a month, and goes further on GPU, no\u2011code, S3 upload, bulk jobs, OpenAI Vision and team\u00a0roles.`,
  items: HONESTY_ITEMS
}
