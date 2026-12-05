import React from 'react'

import { Link } from 'components/elements/Link'
import { LONG_DOCUMENT_FAQ } from 'components/pages/pdf/long-document-faq'
import {
  GradientText,
  faqPageStructured,
  formatCheckedAt
} from 'components/patterns/ProductStory'
import { formatPrice } from 'components/patterns/ProductStory/price-comparison'
import { AlternativePricingTitle } from 'components/patterns/ProductStory/alternative-section'
import { FREE_PLAN_REQUESTS_PER_DAY } from 'helpers/free-tier'
import { formatNumber } from 'helpers/format-number'
import {
  FREE_PLAN_REQUEST_TIMEOUT_SECONDS,
  PRO_PLAN_REQUEST_TIMEOUT_SECONDS
} from 'helpers/plan-timeouts'
import {
  FREE_PLAN_SCOPE,
  OFFICE_FIDELITY,
  MICROLINK_PDF_OFFER,
  MICROLINK_PDF_PER_THOUSAND,
  MICROLINK_PDF_PRICE,
  MICROLINK_PDF_VOLUME,
  PDF_HERO_EXAMPLES,
  pdfComparisonRows
} from 'components/pages/pdf/alternative'
import { perThousand } from 'helpers/pro-plans'

const COMPETITOR_PLAN = 'Enterprise 50'
const COMPETITOR_PRICE = 221
const COMPETITOR_VOLUME = 50000
export const COMPETITOR_MB_PER_CREDIT = 0.5
export const COMPETITOR_TRIAL_CREDITS = 100
export const COMPETITOR_SINCE = 2009
export const COMPETITOR_SDKS = 7
const ENTRY_PLAN = 'Micro'
const ENTRY_PRICE = 11
const ENTRY_VOLUME = 200
const ENTRY_PER_MINUTE = 15
const COMPETITOR_PER_MINUTE = 180
const COMPETITOR_CONVERSION_LIMIT_SECONDS = 60
const SAMPLE_PDF_MB = 1
const PRICING_URL = 'https://pdfcrowd.com/pricing/'

const CHECKED_AT = '2026-12-03'
export const LAST_VERIFIED = formatCheckedAt(CHECKED_AT)

const COMPETITOR_PER_THOUSAND = perThousand(COMPETITOR_PRICE, COMPETITOR_VOLUME)
const EXTRA_MONTHLY_COST = formatPrice(COMPETITOR_PRICE - MICROLINK_PDF_PRICE)
const SAMPLE_CREDITS = Math.ceil(SAMPLE_PDF_MB / COMPETITOR_MB_PER_CREDIT)
const SAMPLE_PDFS = Math.floor(COMPETITOR_VOLUME / SAMPLE_CREDITS)
const SAMPLE_PER_THOUSAND = perThousand(COMPETITOR_PRICE, SAMPLE_PDFS)
const COMPETITOR_OFFER = `${formatNumber(
  COMPETITOR_VOLUME
)} credits for $${COMPETITOR_PRICE}`

export const HERO = {
  competitor: 'PDFCrowd',
  tagline: 'billed per PDF, not per half\u00a0megabyte',
  description: `PDFCrowd bills a credit for every ${COMPETITOR_MB_PER_CREDIT} MB of output, so its ${formatNumber(
    COMPETITOR_VOLUME
  )} credits on ${COMPETITOR_PLAN} cover ${formatNumber(
    SAMPLE_PDFS
  )} PDFs of ${SAMPLE_PDF_MB} MB. Microlink bills one request per PDF: ${MICROLINK_PDF_OFFER} a\u00a0month.`,
  cta: 'alternative-pdfcrowd:hero',
  ctaLabel: 'Get your free API key',
  secondaryHref: '/pdf',
  secondaryLabel: 'Explore the PDF API',
  examplesLabel: 'PDF examples',
  examples: PDF_HERO_EXAMPLES
}

export const WHY_SWITCH = {
  caption: <>Reasons to move PDF generation from PDFCrowd to&nbsp;Microlink.</>,
  items: [
    {
      number: '01',
      title: `$${MICROLINK_PDF_PER_THOUSAND} per 1,000 PDFs, against $${SAMPLE_PER_THOUSAND} when each is ${SAMPLE_PDF_MB}\u00a0MB`,
      description: (
        <>
          PDFCrowd counts{' '}
          <b>one credit per {COMPETITOR_MB_PER_CREDIT}&nbsp;MB</b> of output, so
          a {SAMPLE_PDF_MB}&nbsp;MB PDF takes {SAMPLE_CREDITS} credits and{' '}
          {COMPETITOR_PLAN} covers {formatNumber(SAMPLE_PDFS)} of them, $
          {SAMPLE_PER_THOUSAND} per 1,000. Microlink counts{' '}
          <b>one request per PDF</b>, whatever it&nbsp;weighs.
        </>
      )
    },
    {
      number: '02',
      title: `$${MICROLINK_PDF_PRICE} instead of $${COMPETITOR_PRICE} a\u00a0month`,
      description: (
        <>
          PDFCrowd {COMPETITOR_PLAN} is <b>{COMPETITOR_OFFER}/month</b>.
          Microlink Pro is <b>{MICROLINK_PDF_OFFER}/month</b>,{' '}
          <b>{EXTRA_MONTHLY_COST} less a&nbsp;month</b>.
        </>
      )
    },
    {
      number: '03',
      title: 'Office files from the same\u00a0parameter',
      description: (
        <>
          The same <i>pdf</i> parameter turns a <b>.docx, .xlsx or .pptx URL</b>{' '}
          into a PDF, so web pages and documents share one endpoint and one
          price per request. {OFFICE_FIDELITY}
        </>
      )
    },
    {
      number: '04',
      title: 'Screenshots from the same\u00a0key',
      description: (
        <>
          PDFCrowd sells image output as a separate API. On Microlink one
          request can return the PDF plus a <b>screenshot</b>, <b>metadata</b>{' '}
          or <b>markdown</b> of the same&nbsp;page.
        </>
      )
    }
  ]
}

export const PRICE_COMPARISON = {
  title: (
    <AlternativePricingTitle
      lead={`${formatNumber(COMPETITOR_VOLUME)} credits or ${formatNumber(
        MICROLINK_PDF_VOLUME
      )}\u00a0PDFs.`}
      highlight={`${EXTRA_MONTHLY_COST} less per\u00a0month.`}
    />
  ),
  caption: `Microlink bills requests: ${formatNumber(
    MICROLINK_PDF_VOLUME
  )} for $${MICROLINK_PDF_PRICE}\u00a0per\u00a0month, one per PDF. PDFCrowd bills credits: ${formatNumber(
    COMPETITOR_VOLUME
  )} for $${COMPETITOR_PRICE}\u00a0per\u00a0month, one per ${COMPETITOR_MB_PER_CREDIT}\u00a0MB of\u00a0output.`,
  microlink: {
    cta: 'alternative-pdfcrowd:pricing',
    secondaryHref: '/pdf',
    secondaryLabel: 'Explore the PDF API',
    items: [
      'One request per PDF, whatever its\u00a0size',
      'Office documents, screenshots and metadata\u00a0included'
    ]
  },
  competitor: {
    name: `PDFCrowd ${COMPETITOR_PLAN}`,
    price: COMPETITOR_PRICE,
    quota: COMPETITOR_VOLUME,
    unit: 'credits',
    items: [
      `One credit per ${COMPETITOR_MB_PER_CREDIT}\u00a0MB of\u00a0output`,
      `${COMPETITOR_CONVERSION_LIMIT_SECONDS}\u00a0second limit per\u00a0conversion`,
      'No overage\u00a0charge'
    ],
    source: PRICING_URL,
    checkedAt: CHECKED_AT
  },
  note: `With ${SAMPLE_PDF_MB}\u00a0MB PDFs its credits cover ${formatNumber(
    SAMPLE_PDFS
  )} documents, $${SAMPLE_PER_THOUSAND} per 1,000. At low volume, PDFCrowd ${ENTRY_PLAN} is ${formatPrice(
    ENTRY_PRICE
  )} a month for ${formatNumber(
    ENTRY_VOLUME
  )} credits, and Microlink’s free plan gives ${FREE_PLAN_REQUESTS_PER_DAY} requests/day, renews daily, no credit\u00a0card.`
}

const comparisonRows = pdfComparisonRows('pdfcrowd', {
  free: `${COMPETITOR_TRIAL_CREDITS} test credits, valid 1\u00a0month`,
  url: true,
  more: {
    value: 'Partial',
    note: 'PDFCrowd sells image output as a separate\u00a0API.'
  },
  html: true,
  headerFooter: true,
  watermark: true,
  encryption: true,
  pdfa: true,
  merge: {
    value: true,
    note: 'PDFCrowd merges through a separate\u00a0API.'
  }
})

export const COMPARISON = {
  caption: (
    <>
      Every PDFCrowd cell comes from pdfcrowd.com and its{' '}
      <Link href={PRICING_URL} rel='nofollow'>
        pricing
      </Link>
      .
    </>
  ),
  columns: ['Microlink', 'PDFCrowd'],
  rows: comparisonRows,
  competitorKey: 'pdfcrowd',
  lastVerified: LAST_VERIFIED
}

export const HONESTY = {
  title: (
    <>
      When <GradientText>PDFCrowd</GradientText> is the better&nbsp;pick.
    </>
  ),
  caption:
    'PDFCrowd wins on HTML input, headers, footers, watermarks and passwords, PDF/A, client libraries, no-code tools and a long track\u00a0record.',
  items: [
    {
      title: 'Raw HTML\u00a0input',
      description:
        'Convert an HTML string your app builds, not only a live URL. Microlink only takes a URL it can reach, with cookies or headers for pages behind a\u00a0login.'
    },
    {
      title: 'Headers, footers and page\u00a0numbers',
      description:
        'Repeat a header and footer on every page with page numbers, without adding them to the source\u00a0page.'
    },
    {
      title: 'Watermarks and\u00a0passwords',
      description:
        'Stamp a watermark on each page and lock the finished file with a\u00a0password.'
    },
    {
      title: 'PDF/A\u00a0output',
      description:
        'Archival PDF/A output, which Microlink does not\u00a0produce.'
    },
    {
      title: `${COMPETITOR_SDKS} SDKs, a CLI, Zapier and\u00a0Make`,
      description: `${COMPETITOR_SDKS} official SDKs, a command line tool, and Zapier and Make integrations for teams that do not write\u00a0code.`
    },
    {
      title: `Running since ${COMPETITOR_SINCE}, from\u00a0${formatPrice(
        ENTRY_PRICE
      )}`,
      description: `A long track record, and ${ENTRY_PLAN} costs ${formatPrice(
        ENTRY_PRICE
      )} for ${formatNumber(
        ENTRY_VOLUME
      )} credits. Microlink Pro starts at $${MICROLINK_PDF_PRICE}/month for ${formatNumber(
        MICROLINK_PDF_VOLUME
      )}\u00a0requests.`
    }
  ]
}

export const FAQ_CAPTION =
  'Conversion limits, credits per megabyte, cost at volume and when PDFCrowd still fits\u00a0better.'

export const FAQ_ITEMS = [
  {
    question: 'What limits does PDFCrowd put on conversions?',
    text: `PDFCrowd’s pricing page lists ${COMPETITOR_PER_MINUTE} conversions per minute and a ${COMPETITOR_CONVERSION_LIMIT_SECONDS} second limit per conversion on ${COMPETITOR_PLAN}, and ${ENTRY_PER_MINUTE} per minute on ${ENTRY_PLAN}. Microlink publishes no conversions-per-minute or concurrency figure, and each request has a ${PRO_PLAN_REQUEST_TIMEOUT_SECONDS} second timeout on Pro and ${FREE_PLAN_REQUEST_TIMEOUT_SECONDS} seconds on the free plan.`,
    answer: (
      <>
        <div>
          PDFCrowd’s{' '}
          <Link href={PRICING_URL} rel='nofollow'>
            pricing page
          </Link>{' '}
          lists <b>{COMPETITOR_PER_MINUTE} conversions per minute</b> and a{' '}
          {COMPETITOR_CONVERSION_LIMIT_SECONDS}&nbsp;second limit per conversion
          on {COMPETITOR_PLAN}, and {ENTRY_PER_MINUTE} per minute on&nbsp;
          {ENTRY_PLAN}.
        </div>
        <div>
          Microlink publishes no conversions-per-minute or concurrency figure,
          and each request has a {PRO_PLAN_REQUEST_TIMEOUT_SECONDS}&nbsp;second
          timeout on Pro and {FREE_PLAN_REQUEST_TIMEOUT_SECONDS} seconds on the
          free&nbsp;plan.
        </div>
      </>
    )
  },
  {
    question: 'How many credits does one PDF take on PDFCrowd?',
    text: `One credit per ${COMPETITOR_MB_PER_CREDIT} MB of output, so any PDF over ${COMPETITOR_MB_PER_CREDIT} MB takes two credits or more and a ${SAMPLE_PDF_MB} MB PDF takes ${SAMPLE_CREDITS}. Microlink counts one request per PDF, whatever it weighs.`,
    answer: (
      <>
        <div>
          One credit per <b>{COMPETITOR_MB_PER_CREDIT}&nbsp;MB</b> of output, so
          any PDF over {COMPETITOR_MB_PER_CREDIT}&nbsp;MB takes two credits or
          more and a {SAMPLE_PDF_MB}&nbsp;MB PDF takes {SAMPLE_CREDITS}.
        </div>
        <div>
          Microlink counts <b>one request per PDF</b>, whatever it&nbsp;weighs.
        </div>
      </>
    )
  },
  {
    question: `What does ${COMPETITOR_PLAN} buy against Microlink Pro?`,
    text: `PDFCrowd ${COMPETITOR_PLAN} is $${COMPETITOR_PRICE} a month for ${formatNumber(
      COMPETITOR_VOLUME
    )} credits, $${COMPETITOR_PER_THOUSAND} per 1,000 credits. With ${SAMPLE_PDF_MB} MB PDFs those credits cover ${formatNumber(
      SAMPLE_PDFS
    )} documents, $${SAMPLE_PER_THOUSAND} per 1,000 PDFs. Microlink Pro is $${MICROLINK_PDF_PRICE} a month for ${formatNumber(
      MICROLINK_PDF_VOLUME
    )} requests, $${MICROLINK_PDF_PER_THOUSAND} per 1,000 PDFs of any size.`,
    answer: (
      <>
        <div>
          PDFCrowd {COMPETITOR_PLAN} is <b>${COMPETITOR_PRICE}/month</b> for{' '}
          {formatNumber(COMPETITOR_VOLUME)} credits, ${COMPETITOR_PER_THOUSAND}{' '}
          per 1,000 credits. With {SAMPLE_PDF_MB}
          &nbsp;MB PDFs those credits cover {formatNumber(SAMPLE_PDFS)}{' '}
          documents, ${SAMPLE_PER_THOUSAND} per 1,000&nbsp;PDFs.
        </div>
        <div>
          Microlink Pro is <b>${MICROLINK_PDF_PRICE}/month</b> for{' '}
          {formatNumber(MICROLINK_PDF_VOLUME)} requests, $
          {MICROLINK_PDF_PER_THOUSAND} per 1,000 PDFs of any&nbsp;size.
        </div>
      </>
    )
  },
  {
    question: 'Does Microlink accept an HTML string instead of a URL?',
    text: 'No. Microlink renders a URL it can reach, so an invoice or report your app builds has to be reachable at a URL first. PDFCrowd converts both URLs and raw HTML, which suits apps that never publish the page.',
    answer: (
      <>
        <div>
          No. Microlink renders a <b>URL it can reach</b>, so an invoice or
          report your app builds has to be reachable at a URL&nbsp;first.
        </div>
        <div>
          PDFCrowd converts both URLs and raw HTML, which suits apps that never
          publish the&nbsp;page.
        </div>
      </>
    )
  },
  {
    question: 'Can Microlink add watermarks, passwords or PDF/A?',
    text: 'No. Microlink returns the rendered PDF with layout options such as paper size, margins, scale and page ranges. PDFCrowd adds headers and footers with page numbers, watermarks, password protection and PDF/A, so a workflow that depends on them is a reason to stay.',
    answer: (
      <>
        <div>
          No. Microlink returns the rendered PDF with layout options such as
          paper size, margins, scale and page&nbsp;ranges.
        </div>
        <div>
          PDFCrowd adds headers and footers with page numbers, watermarks,
          password protection and PDF/A, so a workflow that depends on them is a
          reason to&nbsp;stay.
        </div>
      </>
    )
  },
  {
    question: 'Does Microlink turn office documents into PDFs?',
    text: `Yes. Give it the URL of a Word, Excel or PowerPoint file (.docx, .xlsx, .pptx) and set pdf=true. The answer is a PDF of that document, billed as one request like any web page. ${OFFICE_FIDELITY}`,
    answer: (
      <>
        <div>
          Yes. Give it the URL of a Word, Excel or PowerPoint file (
          <b>.docx, .xlsx, .pptx</b>) and set <i>pdf=true</i>.
        </div>
        <div>
          The answer is a PDF of that document, billed as one request like any
          web&nbsp;page. {OFFICE_FIDELITY}
        </div>
      </>
    )
  },
  LONG_DOCUMENT_FAQ,
  {
    question: 'How do I test both before paying?',
    text: `Microlink gives you ${FREE_PLAN_REQUESTS_PER_DAY} requests/day, renews daily, no credit card, ${FREE_PLAN_SCOPE}. PDFCrowd gives ${COMPETITOR_TRIAL_CREDITS} test credits that stay valid for one month.`,
    answer: (
      <>
        <div>
          Microlink gives you <b>{FREE_PLAN_REQUESTS_PER_DAY} requests/day</b>,
          renews daily, no credit card, {FREE_PLAN_SCOPE}.
        </div>
        <div>
          PDFCrowd gives {COMPETITOR_TRIAL_CREDITS} test credits that stay valid
          for one&nbsp;month.
        </div>
      </>
    )
  },
  {
    question: 'What changes when I move URL conversions from PDFCrowd?',
    text: 'Each conversion becomes one Microlink request with the page URL and pdf=true, plus pdf.format, pdf.margin, pdf.landscape or pdf.pageRanges when you need them. HTML strings have to be served at a URL first, and headers, footers or watermarks have to live in the page itself.',
    answer: (
      <>
        <div>
          Each conversion becomes one Microlink request with the page URL and{' '}
          <i>pdf=true</i>, plus <i>pdf.format</i>, <i>pdf.margin</i>,{' '}
          <i>pdf.landscape</i> or <i>pdf.pageRanges</i> when you need&nbsp;them.
        </div>
        <div>
          HTML strings have to be served at a URL first, and headers, footers or
          watermarks have to live in the page itself. Start from the{' '}
          <Link href='/docs/guides/pdf'>PDF&nbsp;guide</Link>.
        </div>
      </>
    )
  }
]

export const FAQ_STRUCTURED = faqPageStructured(FAQ_ITEMS)

export const CTA = {
  caption:
    'Turn web pages and office documents into PDFs, one request each, at one flat\u00a0price.',
  cta: 'alternative-pdfcrowd:footer-cta',
  links: [
    { href: '/pdf', label: 'Explore the PDF API' },
    { href: '/docs/guides/pdf', label: 'Read the PDF guide' }
  ]
}

export const META = {
  title: 'PDFCrowd Alternative Billed per PDF, Not by Output Size',
  description: `PDFCrowd bills a credit per ${COMPETITOR_MB_PER_CREDIT} MB, so ${SAMPLE_PDF_MB} MB PDFs cost $${SAMPLE_PER_THOUSAND} per 1,000 on ${COMPETITOR_PLAN}. Microlink is $${MICROLINK_PDF_PER_THOUSAND} per 1,000 PDFs.`
}

export const STRUCTURED = [
  {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    name: 'PDFCrowd Alternative Billed per PDF, Not by Output Size |\u00a0Microlink',
    description: META.description,
    url: 'https://microlink.io/alternative/pdfcrowd',
    mainEntity: {
      '@type': 'SoftwareApplication',
      name: 'Microlink',
      applicationCategory: ['DeveloperApplication', 'WebApplication'],
      url: 'https://microlink.io',
      offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' }
    }
  },
  FAQ_STRUCTURED
]
