import React from 'react'

import { Link } from 'components/elements/Link'
import { LONG_DOCUMENT_FAQ } from 'components/pages/pdf/long-document-faq'
import {
  GradientText,
  alternativeStructured,
  formatCheckedAt
} from 'components/patterns/ProductStory'
import { formatPrice } from 'components/patterns/ProductStory/price-comparison'
import { AlternativePricingTitle } from 'components/patterns/ProductStory/alternative-section'
import { FREE_PLAN_REQUESTS_PER_DAY } from 'helpers/free-tier'
import { formatNumber } from 'helpers/format-number'
import {
  FREE_PLAN_SCOPE,
  OFFICE_FIDELITY,
  ENTRY_PDF_OFFER,
  PDF_HERO_EXAMPLES,
  pdfComparisonRows,
  pdfOfferFor
} from 'components/pages/pdf/alternative'
import { perThousand } from 'helpers/pro-plans'

const COMPETITOR_PLAN = 'Business'
const COMPETITOR_PRICE = 390
const COMPETITOR_ANNUAL_PRICE = 325
const COMPETITOR_VOLUME = 50000
const COMPETITOR_OVERAGE = 0.05
export const COMPETITOR_FREE_CONVERSIONS = 250
export const COMPETITOR_TOOLS = '300+'
export const COMPETITOR_REGIONS = 8
const COMPETITOR_FILE_RETENTION_HOURS = 3
const ENTRY_PLAN = 'Developer'
const ENTRY_PRICE = 35
const ENTRY_ANNUAL_PRICE = 29
const ENTRY_VOLUME = 1000
const PRICING_URL = 'https://www.convertapi.com/prices'

const CHECKED_AT = '2026-12-03'
export const LAST_VERIFIED = formatCheckedAt(CHECKED_AT)

const COMPETITOR_PER_THOUSAND = perThousand(COMPETITOR_PRICE, COMPETITOR_VOLUME)
const COMPETITOR_ANNUAL_PER_THOUSAND = perThousand(
  COMPETITOR_ANNUAL_PRICE,
  COMPETITOR_VOLUME
)
const OVERAGE_PER_THOUSAND = formatPrice(COMPETITOR_OVERAGE * 1000)
const VOLUME_OFFER = pdfOfferFor(COMPETITOR_VOLUME)
const VOLUME_RATIO = VOLUME_OFFER.volume / COMPETITOR_VOLUME
const EXTRA_MONTHLY_COST = formatPrice(VOLUME_OFFER.price - COMPETITOR_PRICE)
const ANNUAL_EXTRA_MONTHLY_COST = formatPrice(
  VOLUME_OFFER.price - COMPETITOR_ANNUAL_PRICE
)
const BREAK_EVEN_VOLUME =
  COMPETITOR_VOLUME +
  Math.round((VOLUME_OFFER.price - COMPETITOR_PRICE) / COMPETITOR_OVERAGE)
const COMPETITOR_OFFER = `${formatNumber(
  COMPETITOR_VOLUME
)} conversions for $${COMPETITOR_PRICE}`

export const HERO = {
  competitor: 'ConvertAPI',
  tagline: `with ${VOLUME_RATIO}× the volume at a similar\u00a0price`,
  description: `ConvertAPI ${COMPETITOR_PLAN} is ${COMPETITOR_OFFER} a month, and each extra one costs $${COMPETITOR_OVERAGE}. Microlink ${VOLUME_OFFER.name} is ${VOLUME_OFFER.offer} a month, web pages and office files\u00a0alike.`,
  cta: 'alternative-convertapi:hero',
  ctaLabel: 'Get your free API key',
  secondaryHref: '/pdf',
  secondaryLabel: 'Explore the PDF API',
  examplesLabel: 'PDF examples',
  examples: PDF_HERO_EXAMPLES
}

export const WHY_SWITCH = {
  caption: <>Reasons to move URL to PDF work from ConvertAPI to Microlink.</>,
  items: [
    {
      number: '01',
      title: `${VOLUME_RATIO}× the volume for ${EXTRA_MONTHLY_COST}\u00a0more`,
      description: (
        <>
          ConvertAPI {COMPETITOR_PLAN} is <b>{COMPETITOR_OFFER}/month</b>, and
          each conversion past the plan costs <b>${COMPETITOR_OVERAGE}</b>,{' '}
          {OVERAGE_PER_THOUSAND} per 1,000. Microlink {VOLUME_OFFER.name} is{' '}
          <b>{VOLUME_OFFER.offer}/month</b>, {EXTRA_MONTHLY_COST} more, and
          costs less from {formatNumber(BREAK_EVEN_VOLUME + 1)} PDFs
          a&nbsp;month.
        </>
      )
    },
    {
      number: '02',
      title: `$${ENTRY_PDF_OFFER.price} a month to\u00a0start`,
      description: (
        <>
          Microlink {ENTRY_PDF_OFFER.name} is{' '}
          <b>{ENTRY_PDF_OFFER.offer}/month</b>. ConvertAPI {ENTRY_PLAN} is{' '}
          {formatNumber(ENTRY_VOLUME)} conversions for{' '}
          <b>{formatPrice(ENTRY_PRICE)}/month</b>, or{' '}
          {formatPrice(ENTRY_ANNUAL_PRICE)} billed&nbsp;annually.
        </>
      )
    },
    {
      number: '03',
      title: 'Web pages and office files, one\u00a0parameter',
      description: (
        <>
          A <b>web page URL</b> and a <b>.docx, .xlsx or .pptx URL</b> go
          through the same <i>pdf</i> parameter and come back as a PDF. One
          endpoint, one request per document, whatever the source.{' '}
          {OFFICE_FIDELITY}
        </>
      )
    },
    {
      number: '04',
      title: 'The page as data, not only as a\u00a0file',
      description: (
        <>
          Add <b>metadata</b>, a <b>screenshot</b> or <b>markdown</b> to the
          same request, and keep the title, image and text of every page you
          turn into a&nbsp;PDF.
        </>
      )
    }
  ]
}

export const PRICE_COMPARISON = {
  title: (
    <AlternativePricingTitle
      lead={`${VOLUME_RATIO}× the\u00a0volume.`}
      highlight={`${EXTRA_MONTHLY_COST} more per\u00a0month.`}
    />
  ),
  caption: `Microlink ${VOLUME_OFFER.name} bills requests: ${
    VOLUME_OFFER.volumeLabel
  } for $${
    VOLUME_OFFER.price
  }\u00a0per\u00a0month, one per PDF. ConvertAPI bills conversions: ${formatNumber(
    COMPETITOR_VOLUME
  )} for $${COMPETITOR_PRICE}\u00a0per\u00a0month, billed per\u00a0conversion.`,
  microlink: {
    plan: VOLUME_OFFER.plan,
    cta: 'alternative-convertapi:pricing',
    secondaryHref: '/pdf',
    secondaryLabel: 'Explore the PDF API',
    items: ['Web pages and office files, one request\u00a0each']
  },
  competitor: {
    name: `ConvertAPI ${COMPETITOR_PLAN}`,
    price: COMPETITOR_PRICE,
    quota: COMPETITOR_VOLUME,
    unit: 'conversions',
    items: [
      'Billed per\u00a0conversion',
      `${formatPrice(COMPETITOR_OVERAGE)} per extra\u00a0conversion`,
      `${formatPrice(COMPETITOR_ANNUAL_PRICE)}/month billed\u00a0annually`
    ],
    source: PRICING_URL,
    checkedAt: CHECKED_AT
  },
  note: `Billed annually, ${COMPETITOR_PLAN} costs ${ANNUAL_EXTRA_MONTHLY_COST} less per month than Microlink ${
    VOLUME_OFFER.name
  }. At low volume, ConvertAPI ${ENTRY_PLAN} is ${formatPrice(
    ENTRY_PRICE
  )} a month for ${formatNumber(ENTRY_VOLUME)} conversions and Microlink ${
    ENTRY_PDF_OFFER.name
  } is $${ENTRY_PDF_OFFER.price} for ${
    ENTRY_PDF_OFFER.volumeLabel
  } requests. Microlink’s free plan gives ${FREE_PLAN_REQUESTS_PER_DAY} requests/day, renews daily, no credit\u00a0card.`
}

export const COMPARISON = {
  caption: (
    <>
      Every ConvertAPI cell comes from its{' '}
      <Link href={PRICING_URL} rel='nofollow'>
        pricing&nbsp;page
      </Link>{' '}
      and product pages.
    </>
  ),
  columns: ['Microlink', 'ConvertAPI'],
  rows: pdfComparisonRows('convertapi', {
    free: `${COMPETITOR_FREE_CONVERSIONS} conversions on\u00a0signup`,
    url: true,
    office: {
      value: true,
      note: 'ConvertAPI converts office\u00a0files.'
    },
    cookies: true,
    adblock: true,
    mcp: true,
    html: {
      value: true,
      note: 'ConvertAPI takes it as an uploaded HTML\u00a0file.'
    },
    headerFooter: true,
    watermark: true,
    encryption: true,
    pdfa: true,
    merge: true
  }),
  competitorKey: 'convertapi',
  lastVerified: LAST_VERIFIED
}

export const HONESTY = {
  title: (
    <>
      When <GradientText>ConvertAPI</GradientText> is the better&nbsp;pick.
    </>
  ),
  caption:
    'ConvertAPI wins on its tool catalog, file input, regions, no-code integrations and price at its plan\u00a0size.',
  items: [
    {
      title: `A catalog of ${COMPETITOR_TOOLS} conversion\u00a0tools`,
      description:
        'Merge, watermark, PDF/A, OCR and encryption sit next to HTML and office to PDF. Microlink has no PDF\u00a0post\u2011processing.'
    },
    {
      title: 'Upload the file\u00a0itself',
      description:
        'Send an HTML file straight from your app. Microlink only takes a URL it can reach, so a local file has to be served\u00a0first.'
    },
    {
      title: `${COMPETITOR_REGIONS} processing\u00a0regions`,
      description: `Pick where conversions run, and files are deleted after ${COMPETITOR_FILE_RETENTION_HOURS}\u00a0hours.`
    },
    {
      title: 'Zapier, Make and\u00a0n8n',
      description:
        'Ready-made no-code integrations for teams that wire conversions without writing\u00a0code.'
    },
    {
      title: `A lower bill at ${formatNumber(COMPETITOR_VOLUME)} a\u00a0month`,
      description: `If your volume stays near ${formatNumber(
        COMPETITOR_VOLUME
      )}, ${COMPETITOR_PLAN} is $${COMPETITOR_PRICE}/month, or $${COMPETITOR_ANNUAL_PRICE} billed annually. Microlink needs ${
        VOLUME_OFFER.name
      } for that, at\u00a0$${VOLUME_OFFER.price}.`
    }
  ]
}

export const FAQ_CAPTION =
  'Conversions, office files, post-processing and when ConvertAPI is still the right\u00a0call.'

export const FAQ_ITEMS = [
  {
    question: 'How does ConvertAPI bill?',
    text: `ConvertAPI’s pricing page bills per conversion. ${COMPETITOR_PLAN} is $${COMPETITOR_PRICE} a month for ${formatNumber(
      COMPETITOR_VOLUME
    )} conversions, and every plan charges $${COMPETITOR_OVERAGE} per extra conversion, ${OVERAGE_PER_THOUSAND} per 1,000. Microlink counts one request per PDF, from a web page or an office file.`,
    answer: (
      <>
        <div>
          ConvertAPI’s{' '}
          <Link href={PRICING_URL} rel='nofollow'>
            pricing page
          </Link>{' '}
          bills <b>per conversion</b>. {COMPETITOR_PLAN} is ${COMPETITOR_PRICE}
          /month for {formatNumber(COMPETITOR_VOLUME)} conversions, and every
          plan charges ${COMPETITOR_OVERAGE} per extra conversion,{' '}
          {OVERAGE_PER_THOUSAND} per&nbsp;1,000.
        </div>
        <div>
          Microlink counts <b>one request per PDF</b>, from a web page or an
          office&nbsp;file.
        </div>
      </>
    )
  },
  {
    question: `What do ${formatNumber(
      COMPETITOR_VOLUME
    )} PDFs a month cost on ConvertAPI and Microlink?`,
    text: `ConvertAPI ${COMPETITOR_PLAN} is $${COMPETITOR_PRICE} a month for ${formatNumber(
      COMPETITOR_VOLUME
    )} conversions, $${COMPETITOR_PER_THOUSAND} per 1,000, or $${COMPETITOR_ANNUAL_PRICE} a month billed annually, $${COMPETITOR_ANNUAL_PER_THOUSAND} per 1,000. Microlink ${
      VOLUME_OFFER.name
    } is $${VOLUME_OFFER.price} a month for ${
      VOLUME_OFFER.volumeLabel
    } requests, $${
      VOLUME_OFFER.perThousand
    } per 1,000 if you use them all. At exactly ${formatNumber(
      COMPETITOR_VOLUME
    )} PDFs ConvertAPI costs ${EXTRA_MONTHLY_COST} less, or ${ANNUAL_EXTRA_MONTHLY_COST} less billed annually. Its extra conversions cost $${COMPETITOR_OVERAGE} each, so on monthly billing Microlink costs less from ${formatNumber(
      BREAK_EVEN_VOLUME + 1
    )} PDFs.`,
    answer: (
      <>
        <div>
          ConvertAPI {COMPETITOR_PLAN} is <b>${COMPETITOR_PRICE}/month</b> for{' '}
          {formatNumber(COMPETITOR_VOLUME)} conversions, $
          {COMPETITOR_PER_THOUSAND} per 1,000, or{' '}
          <b>${COMPETITOR_ANNUAL_PRICE}/month</b> billed annually, $
          {COMPETITOR_ANNUAL_PER_THOUSAND} per&nbsp;1,000.
        </div>
        <div>
          Microlink {VOLUME_OFFER.name} is <b>${VOLUME_OFFER.price}/month</b>{' '}
          for {VOLUME_OFFER.volumeLabel} requests, ${VOLUME_OFFER.perThousand}{' '}
          per 1,000 if you use them&nbsp;all.
        </div>
        <div>
          At exactly {formatNumber(COMPETITOR_VOLUME)} PDFs ConvertAPI costs{' '}
          {EXTRA_MONTHLY_COST} less, or {ANNUAL_EXTRA_MONTHLY_COST} less billed
          annually. Its extra conversions cost ${COMPETITOR_OVERAGE} each, so on
          monthly billing Microlink costs less from{' '}
          {formatNumber(BREAK_EVEN_VOLUME + 1)}&nbsp;PDFs.
        </div>
      </>
    )
  },
  {
    question:
      'Can Microlink turn Word, Excel and PowerPoint files into PDFs like ConvertAPI?',
    text: `Yes, from a URL. Pass the URL of a .docx, .xlsx or .pptx file with pdf=true and Microlink returns a PDF of the document, the same parameter that renders a web page. ${OFFICE_FIDELITY} ConvertAPI also converts Word, Excel and PowerPoint files.`,
    answer: (
      <>
        <div>
          Yes, from a URL. Pass the URL of a <b>.docx, .xlsx or .pptx</b> file
          with <i>pdf=true</i> and Microlink returns a PDF of the document, the
          same parameter that renders a web&nbsp;page. {OFFICE_FIDELITY}
        </div>
        <div>
          ConvertAPI also converts Word, Excel and PowerPoint&nbsp;files.
        </div>
      </>
    )
  },
  {
    question: 'Can Microlink merge, watermark or encrypt PDFs?',
    text: `No. Microlink renders a URL to PDF, with no merge, watermark, encryption or PDF/A output. ConvertAPI covers those in its catalog of ${COMPETITOR_TOOLS} tools, along with OCR. If your pipeline post-processes every PDF, that is a real reason to stay.`,
    answer: (
      <>
        <div>
          No. Microlink renders a URL to PDF, with no merge, watermark,
          encryption or PDF/A&nbsp;output.
        </div>
        <div>
          ConvertAPI covers those in its catalog of {COMPETITOR_TOOLS} tools,
          along with OCR. If your pipeline post-processes every PDF, that is a
          real reason to&nbsp;stay.
        </div>
      </>
    )
  },
  {
    question: 'Can I send raw HTML or upload a file to Microlink?',
    text: 'No. Microlink renders a URL it can reach, so HTML your app generates or a file on your disk has to be served at a URL first. ConvertAPI takes the file directly.',
    answer: (
      <>
        <div>
          No. Microlink renders a <b>URL it can reach</b>, so HTML your app
          generates or a file on your disk has to be served at a URL&nbsp;first.
        </div>
        <div>ConvertAPI takes the file&nbsp;directly.</div>
      </>
    )
  },
  LONG_DOCUMENT_FAQ,
  {
    question: 'How do I try Microlink without paying?',
    text: `Microlink gives you ${FREE_PLAN_REQUESTS_PER_DAY} requests/day, renews daily, no credit card, ${FREE_PLAN_SCOPE}. ConvertAPI gives ${COMPETITOR_FREE_CONVERSIONS} free conversions on signup, also without a card.`,
    answer: (
      <>
        <div>
          Microlink gives you <b>{FREE_PLAN_REQUESTS_PER_DAY} requests/day</b>,
          renews daily, no credit card, {FREE_PLAN_SCOPE}.
        </div>
        <div>
          ConvertAPI gives {COMPETITOR_FREE_CONVERSIONS} free conversions on
          signup, also without a&nbsp;card.
        </div>
      </>
    )
  }
]

export const CTA = {
  caption:
    'Turn web pages and office documents into PDFs from a URL, one request each, with no rate limit on paid\u00a0plans.',
  cta: 'alternative-convertapi:footer-cta',
  links: [
    { href: '/pdf', label: 'Explore the PDF API' },
    { href: '/docs/guides/pdf', label: 'Read the PDF guide' }
  ]
}

export const META = {
  title: `ConvertAPI Alternative With ${VOLUME_RATIO}x the Volume at a Similar Price`,
  description: `ConvertAPI ${COMPETITOR_PLAN} is ${COMPETITOR_OFFER} a month. Microlink ${VOLUME_OFFER.name} is ${VOLUME_OFFER.offer}, from web pages and office files.`
}

export const STRUCTURED = alternativeStructured({
  slug: 'convertapi',
  name: `${META.title} |\u00a0Microlink`,
  description: META.description,
  currency: 'USD',
  faqItems: FAQ_ITEMS
})
