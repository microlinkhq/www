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
  UPTIME_SLA,
  perThousand,
  planForVolume,
  pricePerThousand
} from 'helpers/pro-plans'

const CHECKED_AT = '2026-12-05'
export const LAST_VERIFIED = formatCheckedAt(CHECKED_AT)

const PRICING_URL = 'https://renderkit.tech/pricing'
const LINK_PREVIEW_URL = 'https://renderkit.tech/link-preview-api'

export const HOBBY = { name: 'Hobby', price: 9, credits: 5000 }
export const GROWTH = {
  name: 'Growth',
  price: 29,
  credits: 25000,
  requestsPerMinute: 200,
  concurrency: 10
}
export const BUSINESS = { name: 'Business', price: 79, credits: 150000 }
export const TRIAL_CREDITS = 500
export const TRIAL_DAYS = 14
export const EXTRACT_CREDITS = 1
export const SCREENSHOT_CREDITS = 1
export const FULL_PREVIEW_CREDITS = EXTRACT_CREDITS + SCREENSHOT_CREDITS

const previewPer1000 = (plan, previewCredits) =>
  perThousand(plan.price * previewCredits, plan.credits)
const metadataPer1000 = plan => previewPer1000(plan, EXTRACT_CREDITS)
const screenshotPer1000 = plan => previewPer1000(plan, FULL_PREVIEW_CREDITS)

export const HOBBY_PER_1000 = metadataPer1000(HOBBY)
export const HOBBY_SCREENSHOT_PER_1000 = screenshotPer1000(HOBBY)
export const GROWTH_PER_1000 = metadataPer1000(GROWTH)
export const GROWTH_SCREENSHOT_PER_1000 = screenshotPer1000(GROWTH)
export const BUSINESS_PER_1000 = metadataPer1000(BUSINESS)
export const BUSINESS_SCREENSHOT_PER_1000 = screenshotPer1000(BUSINESS)

const GROWTH_CREDITS = formatNumber(GROWTH.credits)
const TRIAL_CREDITS_LABEL = formatNumber(TRIAL_CREDITS)

export const PLAN = planForVolume(GROWTH.credits)
const PLAN_PRICE = `$${PLAN.monthlyPrice.USD}`
const PLAN_RATE = `$${pricePerThousand(PLAN, 'USD')}`
const BUSINESS_CREDITS = formatNumber(BUSINESS.credits)
const BUSINESS_PLAN = planForVolume(BUSINESS.credits)
const BUSINESS_PLAN_PRICE = `$${BUSINESS_PLAN.monthlyPrice.USD}`

export const HERO = {
  slug: 'renderkit',
  competitor: 'RenderKit',
  headline: 'for complete link\u00a0previews',
  caption: `RenderKit returns the title, description and og:* tags, and costs less: $${GROWTH_PER_1000} per 1,000 on ${GROWTH.name} against ${PLAN_RATE} per 1,000 on Microlink ${PLAN.name}. Microlink adds the logo, the oEmbed iframe and the color\u00a0palette.`
}

export const PRICE_COMPARISON = {
  title: (
    <AlternativePricingTitle
      lead='One request per preview.'
      highlight={'Screenshot\u00a0included.'}
    />
  ),
  caption: `Microlink\u00a0${PLAN.name}: ${PLAN.reqsPerMonth} requests for ${PLAN_PRICE}\u00a0per\u00a0month, with or without a screenshot. RenderKit\u00a0${GROWTH.name}: ${GROWTH_CREDITS} credits for $${GROWTH.price}\u00a0per\u00a0month, ${EXTRACT_CREDITS} per extract and ${SCREENSHOT_CREDITS} per\u00a0screenshot.`,
  microlink: {
    plan: PLAN,
    cta: 'alternative-renderkit:pricing',
    secondaryHref: LINK_PREVIEW_HREF,
    secondaryLabel: LINK_PREVIEW_LABEL,
    items: [
      'Metadata plus screenshot in one request, billed\u00a0once',
      'Cache hits don’t spend your\u00a0quota'
    ]
  },
  competitor: {
    name: `RenderKit ${GROWTH.name}`,
    price: GROWTH.price,
    quota: GROWTH.credits,
    unit: 'credits',
    items: [
      `Full metadata plus a screenshot is ${FULL_PREVIEW_CREDITS}\u00a0credits: $${GROWTH_SCREENSHOT_PER_1000} per 1,000`,
      missing(
        `Trial: ${TRIAL_CREDITS_LABEL} credits for ${TRIAL_DAYS} days, no\u00a0renewal`
      ),
      missing(
        `${GROWTH.requestsPerMinute} requests/minute and ${GROWTH.concurrency} concurrent on\u00a0${GROWTH.name}`
      ),
      missing('No uptime SLA on any\u00a0plan')
    ],
    source: PRICING_URL,
    checkedAt: CHECKED_AT
  },
  note: `RenderKit costs less per preview, screenshot included. Per 1,000 previews with full metadata and a screenshot: ${PLAN_RATE} on Microlink ${PLAN.name}, $${HOBBY_SCREENSHOT_PER_1000} on RenderKit ${HOBBY.name}, $${GROWTH_SCREENSHOT_PER_1000} on ${GROWTH.name} and $${BUSINESS_SCREENSHOT_PER_1000} on\u00a0${BUSINESS.name}.`
}

const WHY_SWITCH_ITEMS = [
  {
    number: '01',
    title: 'The fields a link card\u00a0needs',
    description: (
      <>
        RenderKit’s own link preview page says it returns no favicon, logo,
        oEmbed data or twitter:* tags. Microlink returns{' '}
        <b>{MICROLINK_FIELDS}</b>, fills gaps from Twitter Card and
        JSON&#8209;LD tags, and adds the{' '}
        <Link href='/docs/api/parameters/iframe'>oEmbed iframe</Link> and the{' '}
        <Link href='/docs/api/parameters/palette'>color palette</Link> when you
        ask for&nbsp;them.
      </>
    )
  },
  {
    number: '02',
    title: 'Full metadata and a screenshot, one\u00a0request',
    description: (
      <>
        On RenderKit the full metadata is an extract ({EXTRACT_CREDITS} credit)
        and the screenshot is another ({SCREENSHOT_CREDITS}). Its one-call
        screenshot returns the title and og:* tags with the image for{' '}
        {SCREENSHOT_CREDITS} credit, without the meta description, author or
        date. On Microlink the full metadata and a screenshot are{' '}
        <b>one request</b> with one response. RenderKit still costs less:{' '}
        <b>${GROWTH_SCREENSHOT_PER_1000} per 1,000</b> on {GROWTH.name}, against{' '}
        <b>{PLAN_RATE}</b> on Microlink&nbsp;{PLAN.name}.
      </>
    )
  },
  {
    number: '03',
    title: 'A free plan that renews every\u00a0day',
    description: (
      <>
        RenderKit’s trial is{' '}
        <b>
          {TRIAL_CREDITS_LABEL} credits for {TRIAL_DAYS} days
        </b>
        , and the credits do not renew. Microlink’s free plan is{' '}
        <b>
          {FREE_PLAN_REQUESTS_PER_DAY} requests/day, renews daily, no credit
          card
        </b>
        , so your key keeps working after the first&nbsp;fortnight.
      </>
    )
  },
  {
    number: '04',
    title: 'Pages behind antibot\u00a0walls',
    description: (
      <>
        RenderKit says it does no CAPTCHA solving, so a site that blocks
        automated browsers can return its challenge page and the preview shows
        the challenge’s title. Microlink detects 30+ antibot and CAPTCHA
        providers and retries the page HTML through its{' '}
        <Link href='/features/proxy'>proxy</Link> on every API key, free
        included, so the card shows the real&nbsp;page.
      </>
    )
  },
  {
    number: '05',
    title: 'No rate limit on paid\u00a0plans',
    description: (
      <>
        RenderKit {GROWTH.name} allows{' '}
        <b>
          {GROWTH.requestsPerMinute} requests per minute and{' '}
          {GROWTH.concurrency} at once
        </b>
        , and a chat message with five links is five requests. Microlink has{' '}
        <b>no rate limit on paid plans</b>, so a burst of shared links does not
        queue behind a&nbsp;limiter.
      </>
    )
  }
]

const COMPARISON_DATA = [
  {
    feature: 'Free\u00a0plan',
    microlink: `${FREE_PLAN_REQUESTS_PER_DAY}\u00a0requests/day, renews\u00a0daily`,
    renderkit: `${TRIAL_CREDITS_LABEL} credits, ${TRIAL_DAYS}\u00a0days`
  },
  {
    feature: 'Price per 1,000 metadata\u00a0previews',
    microlink: `${LOWEST_RATE_USD} to\u00a0${ENTRY_RATE_USD}`,
    renderkit: `$${BUSINESS_PER_1000} to\u00a0$${HOBBY_PER_1000}`,
    note: `RenderKit goes from $${HOBBY_PER_1000} on ${HOBBY.name} to $${BUSINESS_PER_1000} on ${BUSINESS.name}. Microlink goes from ${ENTRY_RATE_USD} on ${DEFAULT_PLAN.name} to ${LOWEST_RATE_USD} on\u00a0${TOP_PLAN.name}.`
  },
  {
    feature:
      'Price per 1,000 previews with full metadata and a\u00a0screenshot',
    microlink: `${LOWEST_RATE_USD} to\u00a0${ENTRY_RATE_USD}`,
    renderkit: `$${BUSINESS_SCREENSHOT_PER_1000} to\u00a0$${HOBBY_SCREENSHOT_PER_1000}`
  },
  { ...MICROLINK_FIELD_ROWS.normalized, renderkit: true },
  { ...MICROLINK_FIELD_ROWS.javascript, renderkit: true },
  {
    ...MICROLINK_FIELD_ROWS.screenshot,
    renderkit: `+${SCREENSHOT_CREDITS}\u00a0credit`
  },
  {
    feature: 'Author and published\u00a0date',
    microlink: true,
    renderkit: 'Opt\u2011in'
  },
  { ...MICROLINK_FIELD_ROWS.logo, renderkit: false },
  { ...MICROLINK_FIELD_ROWS.oembed, renderkit: false },
  { ...MICROLINK_FIELD_ROWS.twitter, renderkit: false },
  { ...MICROLINK_FIELD_ROWS.palette, renderkit: false },
  {
    feature: 'Antibot and CAPTCHA (30+\u00a0providers)',
    href: '/features/antibot',
    microlink: true,
    renderkit: false,
    note: 'RenderKit states it does no CAPTCHA solving. Its extracts leave through US residential\u00a0IPs.'
  },
  {
    feature: 'Rate\u00a0limit',
    microlink: 'None on paid\u00a0plans',
    renderkit: `${GROWTH.requestsPerMinute}/minute on\u00a0${GROWTH.name}`
  },
  {
    feature: 'Uptime\u00a0SLA',
    microlink: `${UPTIME_SLA}% on paid\u00a0plans`,
    renderkit: false
  },
  {
    feature: 'Async jobs and\u00a0webhooks',
    microlink: false,
    renderkit: true
  }
]

const HONESTY_ITEMS = [
  {
    title: 'Cheaper per\u00a0preview',
    description: `RenderKit ${GROWTH.name} is $${GROWTH.price}/month for ${GROWTH_CREDITS} metadata previews, and ${BUSINESS.name} $${BUSINESS.price} for ${BUSINESS_CREDITS}, $${BUSINESS_PER_1000} per 1,000. The Microlink plans for those volumes are ${PLAN.name} at ${PLAN_PRICE} and ${BUSINESS_PLAN.name} at ${BUSINESS_PLAN_PRICE}. Its one-call screenshot with the title and og:* tags is also ${SCREENSHOT_CREDITS} credit, so an image card costs the same. Full metadata plus a screenshot takes ${FULL_PREVIEW_CREDITS} credits and still costs less than\u00a0Microlink.`
  },
  {
    title: 'Hosted screenshots for a\u00a0year',
    description:
      'RenderKit hosts screenshots as public, content\u2011addressed URLs on its CDN for 365 days, and an identical render maps to the same file. If the preview image has to live in an archive, that is one less copy to\u00a0keep.'
  },
  {
    title: 'Async jobs with signed\u00a0webhooks',
    description:
      'RenderKit can run a render as a job and call you back with an HMAC\u2011signed webhook. Microlink answers every request synchronously and has no\u00a0webhooks.'
  },
  {
    title: 'A balance that cannot\u00a0overrun',
    description:
      'RenderKit has no overage: at zero credits a render answers 429 QUOTA_EXCEEDED, and failed renders are refunded. If the bill must never pass the plan price, that is a simple\u00a0model.'
  }
]

export const FAQ_CAPTION =
  'Credits, fields, trials and limits, from RenderKit’s own pricing and link preview\u00a0pages.'

export const FAQ_ITEMS = [
  {
    question:
      'How much does a link preview cost on RenderKit and on Microlink?',
    text: `RenderKit bills credits: an extract with the full metadata is ${EXTRACT_CREDITS} credit, and full metadata plus a screenshot is ${FULL_PREVIEW_CREDITS}. A /v1/screenshot call with meta_og returns the image with the title and og:* tags for ${SCREENSHOT_CREDITS} credit, without the meta description. Per 1,000 metadata previews that is $${HOBBY_PER_1000} on ${HOBBY.name} ($${HOBBY.price}/month), $${GROWTH_PER_1000} on ${GROWTH.name} ($${GROWTH.price}/month) and $${BUSINESS_PER_1000} on ${BUSINESS.name} ($${BUSINESS.price}/month). Microlink ${PLAN.name} is ${PLAN_PRICE}/month for ${PLAN.reqsPerMonth} requests, ${PLAN_RATE} per 1,000, and a screenshot in the same request does not cost more. RenderKit is the cheaper of the two, with or without the\u00a0screenshot.`
  },
  {
    question: 'Which fields does Microlink return that RenderKit does not?',
    text: `RenderKit’s link preview page says it returns no favicon, logo, oEmbed data or twitter:* tags. Microlink returns ${MICROLINK_FIELDS}. Twitter Card and JSON-LD tags fill any normalized field the Open Graph tags leave out, iframe=true adds the oEmbed embed HTML, and palette=true adds the dominant colors of the image and\u00a0logo.`
  },
  {
    question: 'Does Microlink render JavaScript for link previews?',
    text: 'Yes. The prerender parameter defaults to auto: a page that needs JavaScript loads in a headless browser, and a page that does not is fetched with a plain HTTP request, which is faster. Set prerender=true to always use the browser. RenderKit loads every page in Chromium and waits for the network to go\u00a0idle.'
  },
  {
    question: 'How does the free plan compare with RenderKit’s trial?',
    text: `RenderKit’s trial is ${TRIAL_CREDITS_LABEL} credits for ${TRIAL_DAYS} days with no card, and the credits do not renew. Microlink’s free plan is ${FREE_PLAN_REQUESTS_PER_DAY} requests/day, renews daily, no credit card, with no end\u00a0date.`
  },
  {
    question: 'How do I call the API from a public web page?',
    text: 'RenderKit says it has no signed URLs: its screenshot URLs are public, content-addressed links that anyone with the link can open. To call Microlink from a public page, put @microlink/edge-proxy in front of it: it deploys as a Vercel Edge Function, allows only the origins you list, and keeps your API key on the\u00a0server.'
  },
  {
    question: 'What happens when a site blocks the preview?',
    text: 'RenderKit says it does no CAPTCHA solving, and a site that blocks automated browsers may return its challenge page, which then becomes the preview title. Microlink detects 30+ antibot and CAPTCHA providers, and with any API key, free included, it retries the page HTML through its proxy tiers. On the free endpoint a detected block answers EPROXYNEEDED instead of a wrong\u00a0preview.'
  },
  {
    question: 'Is there a rate limit?',
    text: `RenderKit ${GROWTH.name} allows ${GROWTH.requestsPerMinute} requests per minute and ${GROWTH.concurrency} at once, and has no batch endpoint, so a message with five links is five requests. Microlink has no rate limit on paid plans. The free plan allows ${FREE_PLAN_REQUESTS_PER_DAY} requests a\u00a0day.`
  },
  {
    question: 'When is RenderKit the better choice?',
    text: `When price decides and the title, description and og:* tags are enough: RenderKit ${GROWTH.name} costs $${GROWTH_PER_1000} per 1,000 previews against ${PLAN_RATE} on Microlink ${PLAN.name}, and the same for an image card with og:* tags. Also when you want async jobs with signed webhooks, or screenshots hosted on a CDN for a year. If your cards need a logo, an embed or brand colors, Microlink returns them in the same\u00a0request.`
  }
]

export const WHY_SWITCH = {
  caption: <>Where Microlink and RenderKit differ for link&nbsp;previews.</>,
  items: WHY_SWITCH_ITEMS
}

export const COMPARISON = {
  caption: (
    <>
      Based on RenderKit’s{' '}
      <Link href={LINK_PREVIEW_URL}>link preview page</Link> and{' '}
      <Link href={PRICING_URL}>pricing&nbsp;page</Link>.
    </>
  ),
  columns: ['Microlink', 'RenderKit'],
  rows: COMPARISON_DATA,
  competitorKey: 'renderkit',
  lastVerified: LAST_VERIFIED
}

export const HONESTY = {
  title: (
    <>
      When <GradientText>RenderKit</GradientText> is the better&nbsp;pick.
    </>
  ),
  caption:
    'RenderKit is a rendering API that also reads metadata. These are the cases where that pays\u00a0off.',
  items: HONESTY_ITEMS
}

export const CTA = {
  caption:
    'Pass any URL and get back the title, image, logo and embed, normalized the same way for every\u00a0site.',
  cta: 'alternative-renderkit:footer-cta',
  links: [
    { href: LINK_PREVIEW_HREF, label: LINK_PREVIEW_LABEL },
    { href: '/docs/api/parameters/meta', label: 'Read the metadata reference' }
  ]
}

export const META = {
  title: 'RenderKit Alternative for Complete Link Previews',
  description:
    'Microlink vs RenderKit: logo, oEmbed and color palette in every link preview, and one request with or without a screenshot.'
}

export const STRUCTURED = alternativeStructured({
  slug: 'renderkit',
  name: 'RenderKit Alternative for Complete Link Previews |\u00a0Microlink',
  description: META.description,
  currency: 'USD',
  faqItems: FAQ_ITEMS
})
