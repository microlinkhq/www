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
import { FREE_PLAN_REQUESTS_PER_DAY } from 'helpers/free-tier'
import {
  LINK_PREVIEW_HREF,
  LINK_PREVIEW_LABEL,
  MICROLINK_FIELD_ROWS,
  MICROLINK_FIELDS
} from 'components/pages/link-preview/alternative'
import {
  DEFAULT_PLAN,
  ENTRY_RATE_USD,
  LOWEST_RATE_USD,
  TOP_PLAN,
  perThousand,
  planForVolume,
  pricePerThousand,
  PAID_CONCURRENCY,
  PAID_CONCURRENCY_SPAN
} from 'helpers/pro-plans'

const CHECKED_AT = '2026-12-05'
export const LAST_VERIFIED = formatCheckedAt(CHECKED_AT)

const PRICING_URL = 'https://www.opengraph.io/pricing'
const CREDITS_URL = 'https://www.opengraph.io/docs/concepts/credits'

export const DEVELOPER = {
  name: 'Developer',
  price: 25,
  credits: 50000,
  concurrency: 5,
  overagePer1000: 1
}
export const OPENGRAPH_FREE = { requestsPerMonth: 100, concurrency: 1 }

export const CREDITS = {
  site: 1,
  javascript: 10,
  standardProxy: 10,
  residentialProxy: 20,
  mobileProxy: 30,
  screenshot: 20,
  oembed: 1,
  extract: 1
}

const creditPer1000 = credits =>
  perThousand(DEVELOPER.price * credits, DEVELOPER.credits)

export const STATIC_PER_1000 = creditPer1000(CREDITS.site)
export const JAVASCRIPT_PER_1000 = creditPer1000(CREDITS.javascript)
export const RESIDENTIAL_PER_1000 = creditPer1000(CREDITS.residentialProxy)
export const SCREENSHOT_PER_1000 = creditPer1000(CREDITS.screenshot)

const DEVELOPER_CREDITS = formatNumber(DEVELOPER.credits)
const JAVASCRIPT_VOLUME = DEVELOPER.credits / CREDITS.javascript
export const JAVASCRIPT_UNFURLS = formatNumber(JAVASCRIPT_VOLUME)

export const PLAN = planForVolume(JAVASCRIPT_VOLUME)
const PLAN_PRICE = `$${PLAN.monthlyPrice.USD}`
const PLAN_RATE = `$${pricePerThousand(PLAN, 'USD')}`
const STATIC_PLAN = planForVolume(DEVELOPER.credits)

export const developerCost = (volume, credits) =>
  DEVELOPER.price +
  (Math.max(0, volume * credits - DEVELOPER.credits) / 1000) *
    DEVELOPER.overagePer1000

const JAVASCRIPT_COST = `$${developerCost(
  PLAN.reqsPerMonthTotal,
  CREDITS.javascript
)}`
const HIGHER_VOLUME = 30000
const HIGHER_PLAN = planForVolume(HIGHER_VOLUME)
const HIGHER_JAVASCRIPT_COST = `$${developerCost(
  HIGHER_VOLUME,
  CREDITS.javascript
)}`

export const HERO = {
  slug: 'opengraph',
  competitor: 'OpenGraph.io',
  headline: 'with one price per\u00a0preview',
  caption: `OpenGraph.io charges ${CREDITS.site} credit for a static page and ${CREDITS.javascript} when it renders JavaScript. Microlink charges one request either way: ${PLAN_RATE} per 1,000 on ${PLAN.name}, with the logo and color palette\u00a0included.`
}

export const PRICE_COMPARISON = {
  title: (
    <AlternativePricingTitle
      lead='One request per preview.'
      highlight={'Whatever the page\u00a0needs.'}
    />
  ),
  caption: `Microlink\u00a0${PLAN.name}: ${PLAN.reqsPerMonth} requests for ${PLAN_PRICE}\u00a0per\u00a0month. OpenGraph.io\u00a0${DEVELOPER.name}: ${DEVELOPER_CREDITS} credits for $${DEVELOPER.price}\u00a0per\u00a0month, ${CREDITS.site} per static page and ${CREDITS.javascript} per JavaScript\u2011rendered\u00a0page.`,
  microlink: {
    plan: PLAN,
    cta: 'alternative-opengraph:pricing',
    secondaryHref: LINK_PREVIEW_HREF,
    secondaryLabel: LINK_PREVIEW_LABEL,
    items: [
      'JavaScript rendering, proxy and screenshot at the same\u00a0price',
      'Cache hits don’t spend your\u00a0quota'
    ]
  },
  competitor: {
    name: `OpenGraph.io ${DEVELOPER.name}`,
    price: DEVELOPER.price,
    quota: DEVELOPER.credits,
    unit: 'credits',
    items: [
      `$${JAVASCRIPT_PER_1000} per 1,000 JavaScript\u2011rendered\u00a0pages`,
      missing(
        `Proxies cost ${CREDITS.standardProxy} to ${CREDITS.mobileProxy} credits, a screenshot\u00a0${CREDITS.screenshot}`
      ),
      missing(
        `${DEVELOPER.concurrency} concurrent requests on\u00a0${DEVELOPER.name}`
      ),
      missing(
        `Free plan: ${OPENGRAPH_FREE.requestsPerMonth} requests/month, ${OPENGRAPH_FREE.concurrency}\u00a0at\u00a0a\u00a0time`
      )
    ],
    source: PRICING_URL,
    checkedAt: CHECKED_AT
  },
  note: `For static pages OpenGraph.io costs far less: $${STATIC_PER_1000} per 1,000 against ${PLAN_RATE}. When pages need JavaScript, $${DEVELOPER.price} buys ${JAVASCRIPT_UNFURLS} previews on OpenGraph.io. At ${PLAN.reqsPerMonth} a month, those previews cost ${JAVASCRIPT_COST} on ${DEVELOPER.name} with overage, against ${PLAN_PRICE} on Microlink\u00a0${PLAN.name}.`
}

const WHY_SWITCH_ITEMS = [
  {
    number: '01',
    title: 'The page decides the cost, not the\u00a0bill',
    description: (
      <>
        On OpenGraph.io a static unfurl is <b>{CREDITS.site} credit</b>, a
        JavaScript render <b>{CREDITS.javascript}</b>, a residential proxy{' '}
        <b>{CREDITS.residentialProxy}</b> and a mobile proxy{' '}
        <b>{CREDITS.mobileProxy}</b>, and the costs add up when combined.
        Microlink charges <b>one request</b> whatever the page needs, so a
        forecast starts from your URL&nbsp;count.
      </>
    )
  },
  {
    number: '02',
    title: 'Logo and palette in the same\u00a0response',
    description: (
      <>
        OpenGraph.io’s unfurl returns title, description, image, site name and
        favicon in its merged hybridGraph. Microlink returns{' '}
        <b>{MICROLINK_FIELDS}</b>, the image and logo with their size and
        dimensions, and the{' '}
        <Link href='/docs/api/parameters/palette'>color palette</Link> when you
        ask for&nbsp;it.
      </>
    )
  },
  {
    number: '03',
    title: 'The embed is not a second\u00a0call',
    description: (
      <>
        OpenGraph.io serves oEmbed from its own endpoint: a second call, from{' '}
        <b>{CREDITS.oembed} credit</b>, plus proxy and rendering credits when it
        builds a fallback card. On Microlink,{' '}
        <Link href='/docs/api/parameters/iframe'>iframe=true</Link> adds the
        embed HTML to the same metadata request, billed&nbsp;once.
      </>
    )
  },
  {
    number: '04',
    title: 'No per\u2011minute rate\u00a0limit',
    description: (
      <>
        OpenGraph.io allows <b>{DEVELOPER.concurrency} concurrent requests</b>{' '}
        on {DEVELOPER.name} and <b>{OPENGRAPH_FREE.concurrency}</b> on the free
        plan, and answers 429 above that. Microlink has{' '}
        <b>no per-minute rate limit on paid plans</b>, and runs them{' '}
        {PAID_CONCURRENCY}.
      </>
    )
  },
  {
    number: '05',
    title: 'A free plan that renews every\u00a0day',
    description: (
      <>
        OpenGraph.io’s free plan is{' '}
        <b>{OPENGRAPH_FREE.requestsPerMonth} requests a month</b>. Microlink’s
        is{' '}
        <b>
          {FREE_PLAN_REQUESTS_PER_DAY} requests/day, renews daily, no credit
          card
        </b>
        , with JavaScript rendering, the proxy and screenshots on the same
        request&nbsp;price.
      </>
    )
  }
]

const COMPARISON_DATA = [
  {
    feature: 'Free\u00a0plan',
    microlink: `${FREE_PLAN_REQUESTS_PER_DAY}\u00a0requests/day, renews\u00a0daily`,
    opengraph: `${OPENGRAPH_FREE.requestsPerMonth}\u00a0requests/month`
  },
  {
    feature: 'Price per 1,000 static\u00a0pages',
    microlink: `${PLAN_RATE} on\u00a0${PLAN.name}`,
    opengraph: `$${STATIC_PER_1000}`,
    note: `OpenGraph.io prices are ${DEVELOPER.name} credits at full use. Microlink goes from ${ENTRY_RATE_USD} per 1,000 on ${DEFAULT_PLAN.name} to ${LOWEST_RATE_USD} on\u00a0${TOP_PLAN.name}.`
  },
  {
    ...MICROLINK_FIELD_ROWS.javascript,
    feature: 'Price per 1,000 JavaScript\u2011rendered\u00a0pages',
    microlink: `${PLAN_RATE} on\u00a0${PLAN.name}`,
    opengraph: `$${JAVASCRIPT_PER_1000}`
  },
  {
    feature: 'Price per 1,000\u00a0screenshots',
    href: '/docs/api/parameters/screenshot',
    microlink: `${PLAN_RATE} on\u00a0${PLAN.name}`,
    opengraph: `$${SCREENSHOT_PER_1000}`,
    note: `OpenGraph.io bills a screenshot at ${CREDITS.screenshot} credits on its own endpoint, and its screenshot URLs expire after 24\u00a0hours.`
  },
  { ...MICROLINK_FIELD_ROWS.normalized, opengraph: true },
  { ...MICROLINK_FIELD_ROWS.logo, opengraph: 'Favicon' },
  { ...MICROLINK_FIELD_ROWS.twitter, opengraph: true },
  {
    ...MICROLINK_FIELD_ROWS.oembed,
    opengraph: `Separate call, from ${CREDITS.oembed}\u00a0credit`
  },
  { ...MICROLINK_FIELD_ROWS.palette, opengraph: 'Not\u00a0documented' },
  {
    feature: 'Proxy when a site\u00a0blocks',
    href: '/features/proxy',
    microlink: 'Same\u00a0price',
    opengraph: `${CREDITS.standardProxy} to ${CREDITS.mobileProxy}\u00a0credits`,
    note: 'OpenGraph.io bills the proxy tier that answered: standard, residential or\u00a0mobile.'
  },
  {
    feature: 'Concurrent\u00a0requests',
    microlink: `${PAID_CONCURRENCY_SPAN} on paid\u00a0plans`,
    opengraph: `${DEVELOPER.concurrency} on\u00a0${DEVELOPER.name}`
  }
]

const HONESTY_ITEMS = [
  {
    title: 'Cheaper for static\u00a0pages',
    description: `A static unfurl is ${CREDITS.site} credit, $${STATIC_PER_1000} per 1,000 on ${DEVELOPER.name}, so $${DEVELOPER.price} covers ${DEVELOPER_CREDITS} of them. Microlink ${STATIC_PLAN.name}, the plan for that volume, is $${STATIC_PLAN.monthlyPrice.USD}. Between ${DEFAULT_PLAN.reqsPerMonth} and ${JAVASCRIPT_UNFURLS} JavaScript\u2011rendered previews a month, ${DEVELOPER.name} also costs less than Microlink\u00a0${PLAN.name}.`
  },
  {
    title: 'Pay\u2011as\u2011you\u2011go\u00a0overage',
    description: `Past the ${DEVELOPER_CREDITS} credits of ${DEVELOPER.name}, OpenGraph.io keeps answering at $${DEVELOPER.overagePer1000} per 1,000 credits and bills it at the end of the cycle, so a busy month never stops your\u00a0previews.`
  },
  {
    title: 'Retries billed only when they\u00a0work',
    description:
      'OpenGraph.io escalates from no proxy to standard, residential and mobile proxies, and charges only for the attempt that succeeds. Failed attempts do not spend\u00a0credits.'
  },
  {
    title: 'Selector extraction with an AI safety\u00a0check',
    description: `Its extract endpoint takes CSS selectors and can sanitize the text against prompt injection before it reaches your model, for ${CREDITS.extract} credit a\u00a0call.`
  }
]

export const FAQ_CAPTION =
  'Credits, fields, proxies and limits, from OpenGraph.io’s own pricing and\u00a0docs.'

export const FAQ_ITEMS = [
  {
    question: 'How does OpenGraph.io pricing compare with Microlink?',
    text: `OpenGraph.io ${DEVELOPER.name} is $${DEVELOPER.price}/month for ${DEVELOPER_CREDITS} credits. A static unfurl is ${CREDITS.site} credit ($${STATIC_PER_1000} per 1,000), JavaScript rendering ${CREDITS.javascript} ($${JAVASCRIPT_PER_1000} per 1,000) and a screenshot ${CREDITS.screenshot} ($${SCREENSHOT_PER_1000} per 1,000). Microlink ${PLAN.name} is ${PLAN_PRICE}/month for ${PLAN.reqsPerMonth} requests, ${PLAN_RATE} per 1,000, whatever the request does. At those rates OpenGraph.io costs less for static and JavaScript-rendered pages, and Microlink costs less for\u00a0screenshots.`
  },
  {
    question: `When does a preview cost more than ${CREDITS.site} credit on OpenGraph.io?`,
    text: `When the page needs JavaScript (${
      CREDITS.javascript
    } credits), a proxy (${CREDITS.standardProxy} standard, ${
      CREDITS.residentialProxy
    } residential, ${CREDITS.mobileProxy} mobile) or a screenshot (${
      CREDITS.screenshot
    }). Combined features add up: JavaScript rendering through a standard proxy is ${
      CREDITS.javascript + CREDITS.standardProxy
    } credits. On Microlink each of those is the same single\u00a0request.`
  },
  {
    question: 'Which fields does Microlink return that OpenGraph.io does not?',
    text: `OpenGraph.io merges Open Graph, Twitter Card and inferred HTML values into a hybridGraph with title, description, image, site name and favicon. Microlink returns ${MICROLINK_FIELDS}, with the image and logo size and dimensions. palette=true adds the dominant colors, and iframe=true the oEmbed embed HTML in the same\u00a0request.`
  },
  {
    question: 'Does Microlink render JavaScript?',
    text: 'Yes, at no extra cost. The prerender parameter defaults to auto: pages that need JavaScript load in a headless browser and the rest are fetched with a plain HTTP request. prerender=true always uses the browser. The request costs the same\u00a0either\u00a0way.'
  },
  {
    question: 'What happens when a site blocks the preview?',
    text: 'OpenGraph.io retries through standard, residential and mobile proxies and bills the tier that answered. Microlink detects 30+ antibot and CAPTCHA providers, and with any API key, free included, retries the page HTML through its proxy tiers at the same request price. On the free endpoint a detected block answers EPROXYNEEDED instead of a wrong\u00a0preview.'
  },
  {
    question: 'How do the free plans compare?',
    text: `OpenGraph.io’s free plan is ${OPENGRAPH_FREE.requestsPerMonth} requests a month, ${OPENGRAPH_FREE.concurrency} at a time, no credit card. Microlink’s is ${FREE_PLAN_REQUESTS_PER_DAY} requests/day, renews daily, no credit card, with JavaScript rendering, the proxy and screenshots\u00a0included.`
  },
  {
    question: 'Is there a concurrency limit?',
    text: `OpenGraph.io allows ${DEVELOPER.concurrency} concurrent requests on ${DEVELOPER.name} and answers 429 above that. Microlink runs ${PAID_CONCURRENCY}, with no per-minute rate\u00a0limit.`
  },
  {
    question: 'When is OpenGraph.io the better choice?',
    text: `When most of your links are static pages that do not block: ${
      CREDITS.site
    } credit is $${STATIC_PER_1000} per 1,000 on ${
      DEVELOPER.name
    }, against ${PLAN_RATE} on Microlink ${
      PLAN.name
    }. Also when you would rather pay overage than have requests stop at the quota. When pages need JavaScript, compare at your own volume: ${
      PLAN.reqsPerMonth
    } previews a month cost ${JAVASCRIPT_COST} on ${
      DEVELOPER.name
    } with overage and ${PLAN_PRICE} on Microlink ${
      PLAN.name
    }, while ${formatNumber(
      HIGHER_VOLUME
    )} cost ${HIGHER_JAVASCRIPT_COST} against $${
      HIGHER_PLAN.monthlyPrice.USD
    } on\u00a0${HIGHER_PLAN.name}.`
  }
]

export const WHY_SWITCH = {
  caption: <>Where Microlink and OpenGraph.io differ for link&nbsp;previews.</>,
  items: WHY_SWITCH_ITEMS
}

export const COMPARISON = {
  caption: (
    <>
      Based on OpenGraph.io’s <Link href={PRICING_URL}>pricing</Link> and{' '}
      <Link href={CREDITS_URL}>credit&nbsp;costs</Link>.
    </>
  ),
  columns: ['Microlink', 'OpenGraph.io'],
  rows: COMPARISON_DATA,
  competitorKey: 'opengraph',
  lastVerified: LAST_VERIFIED
}

export const HONESTY = {
  title: (
    <>
      When <GradientText>OpenGraph.io</GradientText> is the better&nbsp;pick.
    </>
  ),
  caption:
    'OpenGraph.io prices simple pages low and charges for the rest. These are the cases where that pays\u00a0off.',
  items: HONESTY_ITEMS
}

export const CTA = {
  caption:
    'Pass any URL and get back the title, image, logo and embed for one request, rendered or\u00a0not.',
  cta: 'alternative-opengraph:footer-cta',
  links: [
    { href: LINK_PREVIEW_HREF, label: LINK_PREVIEW_LABEL },
    {
      href: '/docs/api/parameters/prerender',
      label: 'Read how prerender works'
    }
  ]
}

export const META = {
  title: 'OpenGraph.io Alternative With One Price per Preview',
  description: `Microlink vs OpenGraph.io: JavaScript rendering, proxy and screenshot count as one request, ${PLAN_PRICE} for ${PLAN.reqsPerMonth}, with no credit multipliers.`
}

export const STRUCTURED = alternativeStructured({
  slug: 'opengraph',
  name: 'OpenGraph.io Alternative With One Price per Preview |\u00a0Microlink',
  description: META.description,
  faqItems: FAQ_ITEMS
})
