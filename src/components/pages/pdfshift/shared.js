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

const COMPETITOR_PLAN = 'Shift\u00a050k'
const COMPETITOR_PRICE = 149
const COMPETITOR_VOLUME = 50000
export const COMPETITOR_MB_PER_CREDIT = 5
const ANNUAL_MONTHS_CHARGED = 10
const MONTHS_PER_YEAR = 12
export const SAMPLE_REPORT_MB = 12
const SAMPLE_REPORT_CREDITS = Math.ceil(
  SAMPLE_REPORT_MB / COMPETITOR_MB_PER_CREDIT
)
export const COMPETITOR_FREE_CREDITS = 50
const COMPETITOR_FREE_MAX_MB = 15
const ENTRY_PLAN = 'Starter'
const ENTRY_PRICE = 9
const ENTRY_VOLUME = 500
const PRICING_URL = 'https://pdfshift.io/pricing'
const DOCS_URL = 'https://docs.pdfshift.io/api-reference/convert-to-pdf'

const CHECKED_AT = '2026-12-03'
export const LAST_VERIFIED = formatCheckedAt(CHECKED_AT)

const COMPETITOR_PER_THOUSAND = perThousand(COMPETITOR_PRICE, COMPETITOR_VOLUME)
const SAMPLE_REPORTS = Math.floor(COMPETITOR_VOLUME / SAMPLE_REPORT_CREDITS)
const LIGHT_OFFER = pdfOfferFor(COMPETITOR_VOLUME)
const HEAVY_OFFER = pdfOfferFor(SAMPLE_REPORTS)
const LIGHT_EXTRA_COST = formatPrice(LIGHT_OFFER.price - COMPETITOR_PRICE)
const HEAVY_SAVING = formatPrice(COMPETITOR_PRICE - HEAVY_OFFER.price)
const COMPETITOR_OFFER = `${formatNumber(
  COMPETITOR_VOLUME
)} credits for $${COMPETITOR_PRICE}`

export const HERO = {
  competitor: 'PDFShift',
  tagline: 'that counts PDFs, not\u00a0megabytes',
  description: `PDFShift charges a credit for every ${COMPETITOR_MB_PER_CREDIT}\u00a0MB a document weighs. Microlink charges one request per PDF, whatever it weighs. ${ENTRY_PDF_OFFER.name} is ${ENTRY_PDF_OFFER.offer} a\u00a0month.`,
  cta: 'alternative-pdfshift:hero',
  ctaLabel: 'Get your free API key',
  secondaryHref: '/pdf',
  secondaryLabel: 'Explore the PDF API',
  examplesLabel: 'PDF examples',
  examples: PDF_HERO_EXAMPLES
}

export const WHY_SWITCH = {
  caption: <>Reasons to move PDF generation from PDFShift to Microlink.</>,
  items: [
    {
      number: '01',
      title: 'A heavy PDF counts the same as a light\u00a0one',
      description: (
        <>
          PDFShift counts{' '}
          <b>one credit per {COMPETITOR_MB_PER_CREDIT}&nbsp;MB</b> of output, so
          a {SAMPLE_REPORT_MB}&nbsp;MB report takes {SAMPLE_REPORT_CREDITS}
          &nbsp;credits. On Microlink every PDF is <b>one request</b>, so the
          bill follows the number of documents, not their&nbsp;weight.
        </>
      )
    },
    {
      number: '02',
      title: `$${HEAVY_OFFER.price} instead of $${COMPETITOR_PRICE} for heavy\u00a0reports`,
      description: (
        <>
          PDFShift {COMPETITOR_PLAN} is <b>{COMPETITOR_OFFER}/month</b>, which
          covers {formatNumber(SAMPLE_REPORTS)} reports of {SAMPLE_REPORT_MB}
          &nbsp;MB. Microlink {HEAVY_OFFER.name} is{' '}
          <b>{HEAVY_OFFER.offer}/month</b>, <b>{HEAVY_SAVING} less a month</b>.
          For {formatNumber(COMPETITOR_VOLUME)} PDFs of{' '}
          {COMPETITOR_MB_PER_CREDIT}
          &nbsp;MB or less, PDFShift costs {LIGHT_EXTRA_COST}&nbsp;less.
        </>
      )
    },
    {
      number: '03',
      title: 'Word, Excel and PowerPoint files\u00a0too',
      description: (
        <>
          Point Microlink at a <b>.docx, .xlsx or .pptx URL</b> and the same{' '}
          <i>pdf</i> parameter returns a PDF. {OFFICE_FIDELITY} PDFShift’s API
          reference lists web pages and HTML as&nbsp;sources.
        </>
      )
    },
    {
      number: '04',
      title: 'Ads and recognized cookie banners blocked by\u00a0default',
      description: (
        <>
          Microlink <b>blocks ads and recognized cookie banners</b> by default,
          so they stay out of the printed page. PDFShift’s API reference lists
          no blocking&nbsp;option.
        </>
      )
    },
    {
      number: '05',
      title: 'More than PDFs from the same\u00a0key',
      description: (
        <>
          The same request can also return a <b>screenshot</b>, <b>metadata</b>{' '}
          or <b>markdown</b> of the page, so a PDF workflow can grow into
          previews or LLM ingestion without a second&nbsp;vendor.
        </>
      )
    }
  ]
}

export const PRICE_COMPARISON = {
  title: (
    <AlternativePricingTitle
      lead={'One request per\u00a0PDF.'}
      highlight={`Not one credit per ${COMPETITOR_MB_PER_CREDIT}\u00a0MB.`}
    />
  ),
  caption: `Microlink ${LIGHT_OFFER.name} bills requests: ${
    LIGHT_OFFER.volumeLabel
  } for $${
    LIGHT_OFFER.price
  }\u00a0per\u00a0month, one per PDF. PDFShift bills credits: ${formatNumber(
    COMPETITOR_VOLUME
  )} for $${COMPETITOR_PRICE}\u00a0per\u00a0month, one per ${COMPETITOR_MB_PER_CREDIT}\u00a0MB of\u00a0output.`,
  microlink: {
    plan: LIGHT_OFFER.plan,
    cta: 'alternative-pdfshift:pricing',
    secondaryHref: '/pdf',
    secondaryLabel: 'Explore the PDF API',
    items: [
      'One request per PDF, whatever its\u00a0size',
      'Office documents, screenshots and metadata\u00a0included'
    ]
  },
  competitor: {
    name: `PDFShift ${COMPETITOR_PLAN}`,
    price: COMPETITOR_PRICE,
    quota: COMPETITOR_VOLUME,
    unit: 'credits',
    items: [
      `One credit per ${COMPETITOR_MB_PER_CREDIT}\u00a0MB of\u00a0output`,
      'Unused credits do not roll\u00a0over'
    ],
    source: PRICING_URL,
    checkedAt: CHECKED_AT
  },
  note: `For ${formatNumber(
    COMPETITOR_VOLUME
  )} PDFs of ${COMPETITOR_MB_PER_CREDIT}\u00a0MB or less a month, PDFShift costs ${LIGHT_EXTRA_COST} less. Billed annually, ${COMPETITOR_PLAN} is ${formatPrice(
    COMPETITOR_PRICE * ANNUAL_MONTHS_CHARGED
  )} a year, about ${formatPrice(
    Math.round((COMPETITOR_PRICE * ANNUAL_MONTHS_CHARGED) / MONTHS_PER_YEAR)
  )} a month. At low volume, PDFShift ${ENTRY_PLAN} is ${formatPrice(
    ENTRY_PRICE
  )} a month for ${formatNumber(
    ENTRY_VOLUME
  )} credits, and Microlink’s free plan gives ${FREE_PLAN_REQUESTS_PER_DAY} requests/day, renews daily, no credit card.`
}

export const COMPARISON = {
  caption: (
    <>
      Every PDFShift cell comes from its pricing page and{' '}
      <Link href={DOCS_URL} rel='nofollow'>
        API&nbsp;reference
      </Link>
      .
    </>
  ),
  columns: ['Microlink', 'PDFShift'],
  rows: pdfComparisonRows('pdfshift', {
    free: `${COMPETITOR_FREE_CREDITS} credits/month`,
    url: true,
    layout: true,
    media: true,
    cookies: true,
    more: {
      value: 'Partial',
      note: 'PDFShift has PNG, JPEG and WebP\u00a0endpoints.'
    },
    html: true,
    headerFooter: true,
    watermark: true,
    encryption: true,
    webhooks: true,
    storage: true
  }),
  competitorKey: 'pdfshift',
  lastVerified: LAST_VERIFIED
}

export const HONESTY = {
  title: (
    <>
      When <GradientText>PDFShift</GradientText> is the better&nbsp;pick.
    </>
  ),
  caption:
    'PDFShift wins on raw HTML input, watermarks and encryption, webhooks and storage targets, a free sandbox and price for light\u00a0files.',
  items: [
    {
      title: 'Raw HTML\u00a0input',
      description:
        'Send the HTML itself, not a URL. Useful for invoices and reports your app renders on the fly. Microlink only takes a URL it can reach, with cookies or headers for pages behind a\u00a0login.'
    },
    {
      title: 'Watermarks and\u00a0encryption',
      description:
        'Watermarks, plus user and owner passwords that can block printing and\u00a0copying.'
    },
    {
      title: 'Webhooks and your own\u00a0bucket',
      description:
        'Async conversions post to a webhook, and PDFs can go straight to your S3, Google Cloud Storage or R2\u00a0bucket.'
    },
    {
      title: 'A free sandbox\u00a0mode',
      description: `${COMPETITOR_FREE_CREDITS} free credits a month, no card, and a sandbox mode that returns watermarked PDFs without spending\u00a0credits.`
    },
    {
      title: 'A lower price for light\u00a0files',
      description: `${ENTRY_PLAN} is ${formatPrice(
        ENTRY_PRICE
      )}/month for ${formatNumber(ENTRY_VOLUME)} credits, and Microlink ${
        ENTRY_PDF_OFFER.name
      } is $${ENTRY_PDF_OFFER.price} for ${
        ENTRY_PDF_OFFER.volumeLabel
      } requests. For ${formatNumber(
        COMPETITOR_VOLUME
      )} PDFs of ${COMPETITOR_MB_PER_CREDIT}\u00a0MB or less, ${COMPETITOR_PLAN} is $${COMPETITOR_PRICE} and Microlink ${
        LIGHT_OFFER.name
      } is\u00a0$${LIGHT_OFFER.price}.`
    }
  ]
}

export const FAQ_CAPTION =
  'Billing units, office files, long documents, migration and when PDFShift is still the right\u00a0call.'

export const FAQ_ITEMS = [
  {
    question: 'How does PDFShift count credits?',
    text: `PDFShift’s pricing page says one credit is consumed per document, counted per ${COMPETITOR_MB_PER_CREDIT} MB of generated data, so a ${SAMPLE_REPORT_MB} MB PDF costs ${SAMPLE_REPORT_CREDITS} credits. Microlink counts one request per PDF whatever it weighs.`,
    answer: (
      <>
        <div>
          PDFShift’s{' '}
          <Link href={PRICING_URL} rel='nofollow'>
            pricing page
          </Link>{' '}
          says one credit is consumed per document,{' '}
          <b>counted per {COMPETITOR_MB_PER_CREDIT}&nbsp;MB</b> of generated
          data, so a {SAMPLE_REPORT_MB}&nbsp;MB PDF costs{' '}
          {SAMPLE_REPORT_CREDITS}
          &nbsp;credits.
        </div>
        <div>
          Microlink counts <b>one request per PDF</b>, whatever it weighs, so a
          report full of photos counts the same as a one-page&nbsp;receipt.
        </div>
      </>
    )
  },
  {
    question: `What do ${formatNumber(
      COMPETITOR_VOLUME
    )} PDFs a month cost on each?`,
    text: `PDFShift ${COMPETITOR_PLAN} is $${COMPETITOR_PRICE} a month for ${formatNumber(
      COMPETITOR_VOLUME
    )} credits, $${COMPETITOR_PER_THOUSAND} per 1,000. Microlink ${
      LIGHT_OFFER.name
    } is $${LIGHT_OFFER.price} a month for ${
      LIGHT_OFFER.volumeLabel
    } requests, $${
      LIGHT_OFFER.perThousand
    } per 1,000 if you use them all. So for ${formatNumber(
      COMPETITOR_VOLUME
    )} PDFs of ${COMPETITOR_MB_PER_CREDIT} MB or less, PDFShift costs ${LIGHT_EXTRA_COST} less. Heavier PDFs turn that around: at ${SAMPLE_REPORT_MB} MB each, ${COMPETITOR_PLAN} covers ${formatNumber(
      SAMPLE_REPORTS
    )} PDFs, and Microlink ${HEAVY_OFFER.name} covers ${
      HEAVY_OFFER.volumeLabel
    } for $${HEAVY_OFFER.price}.`,
    answer: (
      <>
        <div>
          PDFShift {COMPETITOR_PLAN} is <b>${COMPETITOR_PRICE}/month</b> for{' '}
          {formatNumber(COMPETITOR_VOLUME)} credits, ${COMPETITOR_PER_THOUSAND}{' '}
          per 1,000. Microlink {LIGHT_OFFER.name} is{' '}
          <b>${LIGHT_OFFER.price}/month</b> for {LIGHT_OFFER.volumeLabel}{' '}
          requests, ${LIGHT_OFFER.perThousand} per 1,000 if you use them all. So
          for {formatNumber(COMPETITOR_VOLUME)} PDFs of{' '}
          {COMPETITOR_MB_PER_CREDIT}&nbsp;MB or less, PDFShift costs{' '}
          <b>{LIGHT_EXTRA_COST}&nbsp;less</b>.
        </div>
        <div>
          Heavier PDFs turn that around: at {SAMPLE_REPORT_MB}&nbsp;MB each,{' '}
          {COMPETITOR_PLAN} covers {formatNumber(SAMPLE_REPORTS)} PDFs, and
          Microlink {HEAVY_OFFER.name} covers {HEAVY_OFFER.volumeLabel} for{' '}
          <b>${HEAVY_OFFER.price}</b>.
        </div>
      </>
    )
  },
  {
    question: 'Can Microlink convert Word, Excel and PowerPoint files?',
    text: `Yes. Pass the URL of a .docx, .xlsx or .pptx file with pdf=true and Microlink returns a PDF of the document. ${OFFICE_FIDELITY} PDFShift’s API reference lists no office file input.`,
    answer: (
      <>
        <div>
          Yes. Pass the URL of a <b>.docx, .xlsx or .pptx</b> file with{' '}
          <i>pdf=true</i> and Microlink returns a PDF of the&nbsp;document.{' '}
          {OFFICE_FIDELITY}
        </div>
        <div>
          PDFShift’s{' '}
          <Link href={DOCS_URL} rel='nofollow'>
            API reference
          </Link>{' '}
          lists no office file&nbsp;input.
        </div>
      </>
    )
  },
  {
    question: 'Can I send raw HTML to Microlink like I do with PDFShift?',
    text: 'No. Microlink renders a URL it can reach, so HTML your app generates has to be served at a URL first. If you only ever convert HTML strings, PDFShift fits that flow better.',
    answer: (
      <>
        <div>
          No. Microlink renders a <b>URL it can reach</b>, so HTML your app
          generates has to be served at a URL&nbsp;first.
        </div>
        <div>
          If you only ever convert HTML strings, PDFShift fits that flow better.
        </div>
      </>
    )
  },
  {
    question: 'Does Microlink support headers, footers and page numbers?',
    text: 'Yes. Set pdf.displayHeaderFooter to true and pass HTML in pdf.headerTemplate and pdf.footerTemplate. Elements with the pageNumber and totalPages classes print the page number and the total page count, like PDFShift’s page variables.',
    answer: (
      <>
        <div>
          Yes. Set <i>pdf.displayHeaderFooter</i> to true and pass HTML in{' '}
          <i>pdf.headerTemplate</i> and <i>pdf.footerTemplate</i>.
        </div>
        <div>
          Elements with the <i>pageNumber</i> and <i>totalPages</i> classes
          print the page number and the total page count, like PDFShift’s page
          variables. See{' '}
          <Link href='/docs/api/parameters/pdf/displayHeaderFooter'>
            displayHeaderFooter
          </Link>
          .
        </div>
      </>
    )
  },
  LONG_DOCUMENT_FAQ,
  {
    question: 'How do I try Microlink without paying?',
    text: `Microlink gives you ${FREE_PLAN_REQUESTS_PER_DAY} requests/day, renews daily, no credit card, ${FREE_PLAN_SCOPE}. PDFShift gives ${COMPETITOR_FREE_CREDITS} credits a month with files up to ${COMPETITOR_FREE_MAX_MB} MB.`,
    answer: (
      <>
        <div>
          Microlink gives you <b>{FREE_PLAN_REQUESTS_PER_DAY} requests/day</b>,
          renews daily, no credit card, {FREE_PLAN_SCOPE}.
        </div>
        <div>
          PDFShift gives {COMPETITOR_FREE_CREDITS} credits a month with files up
          to {COMPETITOR_FREE_MAX_MB}&nbsp;MB.
        </div>
      </>
    )
  },
  {
    question: 'How much work is it to move from PDFShift?',
    text: 'PDFShift takes a POST with a source and options such as format, margin, landscape, pages and use_print. Microlink takes the URL plus pdf.format, pdf.margin, pdf.landscape, pdf.pageRanges and mediaType. For URL sources, the move is mostly renaming parameters.',
    answer: (
      <>
        <div>
          PDFShift takes a POST with a <i>source</i> and options such as{' '}
          <i>format</i>, <i>margin</i>, <i>landscape</i>, <i>pages</i> and{' '}
          <i>use_print</i>. Microlink takes the URL plus <i>pdf.format</i>,{' '}
          <i>pdf.margin</i>, <i>pdf.landscape</i>, <i>pdf.pageRanges</i> and{' '}
          <i>mediaType</i>.
        </div>
        <div>
          For URL sources, the move is mostly renaming parameters. Start from
          the <Link href='/docs/guides/pdf'>PDF&nbsp;guide</Link>.
        </div>
      </>
    )
  }
]

export const CTA = {
  caption:
    'Turn a web page or office file URL into a PDF, one request each, and add screenshots, metadata or markdown when you need\u00a0them.',
  cta: 'alternative-pdfshift:footer-cta',
  links: [
    { href: '/pdf', label: 'Explore the PDF API' },
    { href: '/docs/guides/pdf', label: 'Read the PDF guide' }
  ]
}

export const META = {
  title: 'PDFShift Alternative That Counts PDFs, Not Megabytes',
  description: `PDFShift bills a credit per ${COMPETITOR_MB_PER_CREDIT} MB of output. Microlink bills one request per PDF: ${ENTRY_PDF_OFFER.name} is ${ENTRY_PDF_OFFER.offer} a month.`
}

export const STRUCTURED = alternativeStructured({
  slug: 'pdfshift',
  name: 'PDFShift Alternative That Counts PDFs, Not Megabytes |\u00a0Microlink',
  description: META.description,
  currency: 'USD',
  faqItems: FAQ_ITEMS
})
