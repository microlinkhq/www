import React from 'react'

import { Link } from 'components/elements/Link'
import {
  GradientText,
  alternativeStructured,
  formatCheckedAt
} from 'components/patterns/ProductStory'
import { missing } from 'components/patterns/ProductStory/price-comparison'
import { AlternativePricingTitle } from 'components/patterns/ProductStory/alternative-section'
import { formatNumber } from 'helpers/format-number'
import {
  FREE_PLAN_REQUESTS_PER_DAY,
  KEYLESS_REQUESTS_PER_DAY
} from 'helpers/free-tier'
import {
  LINK_PREVIEW_HREF,
  LINK_PREVIEW_LABEL,
  MICROLINK_FIELD_ROWS,
  MICROLINK_FIELDS
} from 'components/pages/link-preview/alternative'
import {
  DEFAULT_PLAN,
  ENTRY_RATE_USD,
  ENTRY_VOLUME,
  STARTING_PRICE_USD,
  UPTIME_SLA,
  planForVolume,
  PAID_CONCURRENCY,
  PAID_CONCURRENCY_SPAN
} from 'helpers/pro-plans'

const CHECKED_AT = '2026-12-03'
export const LAST_VERIFIED = formatCheckedAt(CHECKED_AT)

const PRICING_URL = 'https://www.linkpreview.net/#pricing'
const DOCS_URL = 'https://docs.linkpreview.net/'

export const FREE = { name: 'Free', price: 0, requestsPerHour: 60 }
export const BASIC = { name: 'Basic', price: 8, requestsPerHour: 200 }
export const PRO = { name: 'Pro', price: 25, requestsPerHour: 1000 }
export const ENTERPRISE = {
  name: 'Enterprise',
  price: 119,
  requestsPerMinute: 100
}
export const REQUESTS_PER_SECOND_PER_DOMAIN = 1
const HOURS_IN_30_DAYS = 24 * 30

const PRO_MONTHLY_REQUESTS = PRO.requestsPerHour * HOURS_IN_30_DAYS
export const PRO_MONTHLY_CEILING = formatNumber(PRO_MONTHLY_REQUESTS)

export const CEILING_PLAN = planForVolume(PRO_MONTHLY_REQUESTS)
const CEILING_PLAN_PRICE = `$${CEILING_PLAN.monthlyPrice.USD}`

const perHour = plan =>
  `${formatNumber(plan.requestsPerHour)}\u00a0requests/hour`

export const HERO = {
  slug: 'linkpreview',
  competitor: 'LinkPreview.net',
  headline: 'with no hourly\u00a0cap',
  caption: `LinkPreview.net meters its ${FREE.name}, ${BASIC.name} and ${PRO.name} plans by the hour and ${ENTERPRISE.name} by the minute, and keeps its Free and Basic plans for personal use. Microlink ${DEFAULT_PLAN.name} is ${STARTING_PRICE_USD} a month for ${ENTRY_VOLUME} requests, with no per-minute rate limit on paid plans and the logo, embed and palette in the same\u00a0response.`
}

export const PRICE_COMPARISON = {
  title: (
    <AlternativePricingTitle
      lead='A monthly quota.'
      highlight={'No hourly\u00a0window.'}
    />
  ),
  caption: `Microlink\u00a0${
    DEFAULT_PLAN.name
  }: ${ENTRY_VOLUME} requests for ${STARTING_PRICE_USD}\u00a0per\u00a0month, spent at any pace. LinkPreview.net\u00a0${
    PRO.name
  }: ${perHour(PRO)} for $${
    PRO.price
  }\u00a0per\u00a0month, the first plan it lists for commercial\u00a0use.`,
  microlink: {
    plan: DEFAULT_PLAN,
    cta: 'alternative-linkpreview:pricing',
    secondaryHref: LINK_PREVIEW_HREF,
    secondaryLabel: LINK_PREVIEW_LABEL,
    items: [
      'Logo, oEmbed iframe and palette on every\u00a0plan',
      'Cache hits don’t spend your\u00a0quota'
    ]
  },
  competitor: {
    name: `LinkPreview.net ${PRO.name}`,
    price: PRO.price,
    volume: perHour(PRO),
    items: [
      `Up to ${PRO_MONTHLY_CEILING} requests in a 30\u2011day month at the full hourly\u00a0rate`,
      missing(
        `Free (${formatNumber(
          FREE.requestsPerHour
        )}/hour) and Basic (${formatNumber(
          BASIC.requestsPerHour
        )}/hour): personal use\u00a0only`
      ),
      missing(
        `${REQUESTS_PER_SECOND_PER_DOMAIN} request per second to the same\u00a0domain`
      ),
      missing('No JavaScript rendering, no documented\u00a0screenshots')
    ],
    source: PRICING_URL,
    checkedAt: CHECKED_AT
  },
  note: `These are the first plans each product sells for commercial use, not equal volumes. If your traffic is spread evenly over the day, LinkPreview.net ${PRO.name} costs far less: up to ${PRO_MONTHLY_CEILING} requests for $${PRO.price}, which on Microlink takes ${CEILING_PLAN.name} at ${CEILING_PLAN_PRICE}. If it arrives in bursts, the hourly window and the per-domain limit decide how many previews you get, and Microlink has neither on paid\u00a0plans.`
}

const WHY_SWITCH_ITEMS = [
  {
    number: '01',
    title: 'Bursts do not hit an hourly\u00a0wall',
    description: (
      <>
        LinkPreview.net counts requests in a rolling hour:{' '}
        <b>
          {formatNumber(PRO.requestsPerHour)} on {PRO.name}
        </b>
        , and{' '}
        <b>{REQUESTS_PER_SECOND_PER_DOMAIN} request per second to one domain</b>
        , which fails with error 426. A newsletter or a viral thread that shares
        many links at once runs into both. Microlink has{' '}
        <b>no per-minute rate limit on paid plans</b>, which run{' '}
        {PAID_CONCURRENCY}.
      </>
    )
  },
  {
    number: '02',
    title: 'The fields a card needs, on every\u00a0plan',
    description: (
      <>
        LinkPreview.net returns title, description, image and URL on every plan,
        and keeps the icon and the image size for {PRO.name} and up. Microlink
        returns <b>{MICROLINK_FIELDS}</b> on every plan, free included, plus the{' '}
        <Link href='/docs/api/parameters/iframe'>oEmbed iframe</Link> and the{' '}
        <Link href='/docs/api/parameters/palette'>color palette</Link> when you
        ask for&nbsp;them.
      </>
    )
  },
  {
    number: '03',
    title: 'Pages that build their tags with\u00a0JavaScript',
    description: (
      <>
        LinkPreview.net’s docs list pages that add meta tags with JavaScript
        after the document loads as a reason a preview comes back blank.
        Microlink’s <Link href='/docs/api/parameters/prerender'>prerender</Link>{' '}
        defaults to <b>auto</b>: pages that need JavaScript load in a headless
        browser, the rest with a fast HTTP&nbsp;request.
      </>
    )
  },
  {
    number: '04',
    title: 'Pages behind antibot\u00a0walls',
    description: (
      <>
        LinkPreview.net’s docs put advanced bot prevention and CAPTCHAs on the
        target site beyond their control. Microlink detects 30+ antibot and
        CAPTCHA providers and retries the page HTML through its{' '}
        <Link href='/features/proxy'>proxy</Link> on every API key, free
        included.
      </>
    )
  },
  {
    number: '05',
    title: 'Screenshots and more from the same\u00a0key',
    description: (
      <>
        A screenshot of the page, a PDF, Markdown for an LLM or a Lighthouse
        audit come from the same API and the same quota. A{' '}
        <Link href='/docs/api/parameters/screenshot'>screenshot</Link> next to
        the metadata is still <b>one request</b>.
      </>
    )
  }
]

const COMPARISON_DATA = [
  {
    feature: 'Free\u00a0plan',
    microlink: `${FREE_PLAN_REQUESTS_PER_DAY}\u00a0requests/day, renews\u00a0daily`,
    linkpreview: `${formatNumber(
      FREE.requestsPerHour
    )}\u00a0requests/hour, personal\u00a0use`
  },
  {
    feature: 'First paid plan for commercial\u00a0use',
    microlink: `${DEFAULT_PLAN.name}, ${STARTING_PRICE_USD}/month`,
    linkpreview: `${PRO.name}, $${PRO.price}/month`,
    note: `LinkPreview.net lists its Free and Basic plans for personal use only. Microlink ${DEFAULT_PLAN.name} covers ${ENTRY_VOLUME} requests a month, ${ENTRY_RATE_USD} per\u00a01,000.`
  },
  {
    feature: 'Rate\u00a0limit',
    microlink: `None on paid\u00a0plans; ${PAID_CONCURRENCY_SPAN} at\u00a0a\u00a0time`,
    linkpreview: `${perHour(PRO)} on\u00a0${PRO.name}`,
    note: `LinkPreview.net also allows ${REQUESTS_PER_SECOND_PER_DOMAIN} request per second to a single domain, except for a few high-throughput sites such as YouTube and\u00a0Amazon.`
  },
  { ...MICROLINK_FIELD_ROWS.normalized, linkpreview: true },
  {
    feature: 'Image width, height and\u00a0size',
    microlink: true,
    linkpreview: `${PRO.name} and\u00a0up`
  },
  {
    ...MICROLINK_FIELD_ROWS.logo,
    linkpreview: `Icon on ${PRO.name} and\u00a0up`
  },
  {
    feature: 'Author, publisher, date and\u00a0language',
    microlink: true,
    linkpreview: 'Locale and site name from\u00a0Basic'
  },
  {
    ...MICROLINK_FIELD_ROWS.javascript,
    linkpreview: false
  },
  { ...MICROLINK_FIELD_ROWS.oembed, linkpreview: 'Not\u00a0documented' },
  { ...MICROLINK_FIELD_ROWS.palette, linkpreview: 'Not\u00a0documented' },
  {
    feature: 'Antibot and CAPTCHA (30+\u00a0providers)',
    href: '/features/antibot',
    microlink: true,
    linkpreview: false,
    note: 'LinkPreview.net’s docs list advanced bot prevention and CAPTCHA protection on the target site as beyond its\u00a0control.'
  },
  { ...MICROLINK_FIELD_ROWS.screenshot, linkpreview: 'Not\u00a0documented' },
  {
    feature: 'Uptime\u00a0SLA',
    microlink: `${UPTIME_SLA}% on paid\u00a0plans`,
    linkpreview: 'Not\u00a0stated'
  }
]

const HONESTY_ITEMS = [
  {
    title: 'More requests per dollar at a steady\u00a0pace',
    description: `${PRO.name} is $${PRO.price}/month for ${perHour(
      PRO
    )}. Used at that rate around the clock, that is up to ${PRO_MONTHLY_CEILING} requests in a 30-day month. Microlink ${
      DEFAULT_PLAN.name
    } gives ${ENTRY_VOLUME} for ${STARTING_PRICE_USD}, and ${
      CEILING_PLAN.name
    }, the plan that covers that ceiling, is ${CEILING_PLAN_PRICE}. If you need more than ${ENTRY_VOLUME} previews a month, they arrive at an even pace and a title, description and image are enough, LinkPreview.net costs\u00a0less.`
  },
  {
    title: 'A cheap plan for personal\u00a0projects',
    description: `Basic is $${BASIC.price}/month for ${perHour(
      BASIC
    )}. For a personal side project that needs more than Microlink’s free ${FREE_PLAN_REQUESTS_PER_DAY} requests a day, that is the lower\u00a0bill.`
  },
  {
    title: 'Running since\u00a02014',
    description:
      'LinkPreview.net says it has been operational since 2014 and keeps integrations for Amazon, YouTube, X, Wikipedia and other sites that block generic parsers. One GET with an API key header returns JSON, with CORS and JSONP for browser\u00a0calls.'
  }
]

export const FAQ_CAPTION =
  'Hourly limits, fields and plans, from LinkPreview.net’s own homepage and\u00a0docs.'

export const FAQ_ITEMS = [
  {
    question: 'How do LinkPreview.net plans compare with Microlink?',
    text: `LinkPreview.net meters requests per hour: Free is ${formatNumber(
      FREE.requestsPerHour
    )}/hour and Basic ($${BASIC.price}/month) ${formatNumber(
      BASIC.requestsPerHour
    )}/hour, both for personal use only, then ${PRO.name} at $${
      PRO.price
    }/month for ${formatNumber(PRO.requestsPerHour)}/hour and Enterprise at $${
      ENTERPRISE.price
    }/month for ${
      ENTERPRISE.requestsPerMinute
    } requests per minute, both for commercial use. Microlink ${
      DEFAULT_PLAN.name
    } is ${STARTING_PRICE_USD}/month for ${ENTRY_VOLUME} requests, ${ENTRY_RATE_USD} per 1,000, with no per-minute rate limit on paid\u00a0plans.`
  },
  {
    question: 'Is LinkPreview.net cheaper than Microlink?',
    text: `Above ${ENTRY_VOLUME} requests a month at a steady pace, yes. ${
      PRO.name
    } allows ${formatNumber(PRO.requestsPerHour)} requests an hour for $${
      PRO.price
    }, up to ${PRO_MONTHLY_CEILING} in a 30-day month. Microlink ${
      DEFAULT_PLAN.name
    } is ${STARTING_PRICE_USD} for ${ENTRY_VOLUME}, and matching that ceiling takes ${
      CEILING_PLAN.name
    } at ${CEILING_PLAN_PRICE}. When links arrive in bursts, the hourly window and the limit of ${REQUESTS_PER_SECOND_PER_DOMAIN} request per second to one domain cap what you can actually use, and LinkPreview.net returns title, description, image and URL only, with the icon and image size on ${
      PRO.name
    } and\u00a0up.`
  },
  {
    question:
      'Which fields does Microlink return that LinkPreview.net does not?',
    text: `LinkPreview.net returns title, description, image and URL on every plan, adds canonical URL, locale and site name from Basic, and image and icon size from ${PRO.name}. Microlink returns ${MICROLINK_FIELDS} on every plan, with the image and logo size, type and dimensions. iframe=true adds the oEmbed embed HTML and palette=true the dominant\u00a0colors.`
  },
  {
    question: 'Does Microlink work on pages built with JavaScript?',
    text: 'Yes. LinkPreview.net’s docs list pages that add meta tags with JavaScript after the document loads as a reason a preview comes back blank. Microlink’s prerender parameter defaults to auto: pages that need JavaScript load in a headless browser and the rest are fetched with a plain HTTP request. prerender=true always uses the\u00a0browser.'
  },
  {
    question: 'Can I use the free plan in a commercial product?',
    text: `LinkPreview.net lists its Free and Basic plans for personal use only, so commercial use starts at ${PRO.name}, $${PRO.price}/month. Microlink’s free plan is ${FREE_PLAN_REQUESTS_PER_DAY} requests/day, renews daily, no credit card, and ${DEFAULT_PLAN.name} is ${STARTING_PRICE_USD}/month for ${ENTRY_VOLUME}\u00a0requests.`
  },
  {
    question: 'What happens when a site blocks the preview?',
    text: 'LinkPreview.net’s docs list advanced bot prevention and CAPTCHA protection on the target site as beyond its control. Microlink detects 30+ antibot and CAPTCHA providers, and with any API key, free included, retries the page HTML through its proxy tiers. On the free endpoint a detected block answers EPROXYNEEDED instead of a wrong\u00a0preview.'
  },
  {
    question: 'How do I move from LinkPreview.net to Microlink?',
    text: `Swap the endpoint for api.microlink.io and keep the url parameter. title, description, image and url keep their names; image becomes an object with url, width, height, type and size, and logo is new. Send your API key in the x-api-key header to pro.microlink.io, or call api.microlink.io without one for the free endpoint, which allows ${KEYLESS_REQUESTS_PER_DAY} requests a\u00a0day.`
  },
  {
    question: 'When is LinkPreview.net the better choice?',
    text: `When a title, description and image are all you need and your traffic is spread evenly: LinkPreview.net ${PRO.name} fits up to ${PRO_MONTHLY_CEILING} requests in $${PRO.price}. Basic at $${BASIC.price} is also the cheaper plan for a personal project. When you need the logo, the embed, JavaScript rendering, screenshots or bursts of traffic, Microlink covers them in one\u00a0request.`
  }
]

export const WHY_SWITCH = {
  caption: (
    <>Where Microlink and LinkPreview.net differ for link&nbsp;previews.</>
  ),
  items: WHY_SWITCH_ITEMS
}

export const COMPARISON = {
  caption: (
    <>
      Based on LinkPreview.net’s <Link href={PRICING_URL}>pricing</Link> and{' '}
      <Link href={DOCS_URL}>API&nbsp;docs</Link>.
    </>
  ),
  columns: ['Microlink', 'LinkPreview.net'],
  rows: COMPARISON_DATA,
  competitorKey: 'linkpreview',
  lastVerified: LAST_VERIFIED
}

export const HONESTY = {
  title: (
    <>
      When <GradientText>LinkPreview.net</GradientText> is the better&nbsp;pick.
    </>
  ),
  caption:
    'LinkPreview.net is a small, focused preview API. These are the cases where that is\u00a0enough.',
  items: HONESTY_ITEMS
}

export const CTA = {
  caption:
    'Pass any URL and get back the title, image, logo and embed, with no hourly window on paid\u00a0plans.',
  cta: 'alternative-linkpreview:footer-cta',
  links: [
    { href: LINK_PREVIEW_HREF, label: LINK_PREVIEW_LABEL },
    { href: '/docs/api/parameters/meta', label: 'Read the metadata reference' }
  ]
}

export const META = {
  title: 'LinkPreview.net Alternative With No Hourly Cap',
  description: `Microlink vs LinkPreview.net: ${ENTRY_VOLUME} requests a month for ${STARTING_PRICE_USD}, no per-minute rate limit on paid plans, plus logo, oEmbed and JavaScript rendering.`
}

export const STRUCTURED = alternativeStructured({
  slug: 'linkpreview',
  name: 'LinkPreview.net Alternative With No Hourly Cap |\u00a0Microlink',
  description: META.description,
  faqItems: FAQ_ITEMS
})
