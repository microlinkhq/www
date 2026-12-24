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
import { DETACHED_REQUEST_TIMEOUT_MINUTES } from 'helpers/plan-timeouts'
import {
  FREE_PLAN_SCOPE,
  OFFICE_FIDELITY,
  ENTRY_PDF_OFFER,
  PDF_HERO_EXAMPLES,
  pdfComparisonRows,
  pdfOfferFor
} from 'components/pages/pdf/alternative'
import { perThousand } from 'helpers/pro-plans'

const COMPETITOR_PLAN = 'Silver'
const COMPETITOR_PRICE = 1000
const COMPETITOR_VOLUME = 40000
const MID_PLAN = 'Max'
const MID_PRICE = 149
const MID_VOLUME = 5000
const MID_OVERAGE = 0.03
const ENTRY_PLAN = 'Basic'
const ENTRY_PRICE = 15
const ENTRY_VOLUME = 125
const ENTRY_OVERAGE = 0.12
export const COMPETITOR_FREE_DOCUMENTS = 5
const COMPETITOR_SYNC_TIMEOUT_MINUTES = 1
const COMPETITOR_ASYNC_TIMEOUT_MINUTES = 10
const PRICING_URL = 'https://docraptor.com/signup'

const CHECKED_AT = '2026-12-03'
export const LAST_VERIFIED = formatCheckedAt(CHECKED_AT)

const COMPETITOR_PER_THOUSAND = perThousand(COMPETITOR_PRICE, COMPETITOR_VOLUME)
const MID_PER_THOUSAND = perThousand(MID_PRICE, MID_VOLUME)
const ENTRY_PER_THOUSAND = perThousand(ENTRY_PRICE, ENTRY_VOLUME)
const VOLUME_OFFER = pdfOfferFor(COMPETITOR_VOLUME)
const MID_OFFER = pdfOfferFor(MID_VOLUME)
const MID_SAVING = formatPrice(MID_PRICE - MID_OFFER.price)
const ENTRY_EXTRA_COST = formatPrice(ENTRY_PDF_OFFER.price - ENTRY_PRICE)
const MONTHLY_SAVING = formatPrice(COMPETITOR_PRICE - VOLUME_OFFER.price)
const PER_DOCUMENT_RATIO = Number(
  (COMPETITOR_PER_THOUSAND / VOLUME_OFFER.perThousand).toFixed(1)
)
const EXTRA_VOLUME = formatNumber(VOLUME_OFFER.volume - COMPETITOR_VOLUME)
const COMPETITOR_PRICE_LABEL = formatPrice(COMPETITOR_PRICE)
const COMPETITOR_OFFER = `${formatNumber(
  COMPETITOR_VOLUME
)} documents for ${COMPETITOR_PRICE_LABEL}`

export const HERO = {
  competitor: 'DocRaptor',
  tagline: 'that renders the page a browser\u00a0sees',
  description: `DocRaptor prints with Prince, a print engine where JavaScript is opt\u2011in. Microlink renders the live page in Chromium, scripts included. ${ENTRY_PDF_OFFER.name} is ${ENTRY_PDF_OFFER.offer} a\u00a0month.`,
  cta: 'alternative-docraptor:hero',
  ctaLabel: 'Get your free API key',
  secondaryHref: '/pdf',
  secondaryLabel: 'Explore the PDF API',
  examplesLabel: 'PDF examples',
  examples: PDF_HERO_EXAMPLES
}

export const WHY_SWITCH = {
  caption: <>Reasons to move PDF generation from DocRaptor to Microlink.</>,
  items: [
    {
      number: '01',
      title: 'JavaScript runs before the page\u00a0prints',
      description: (
        <>
          Microlink loads the URL in <b>Chromium with JavaScript on</b>, so
          client-rendered apps, charts and dashboards print with their data
          loaded, and <i>mediaType=screen</i> keeps the on-screen layout.
          DocRaptor uses <b>Prince</b>, a print engine where JavaScript is
          opt&#8209;in, built for documents written for&nbsp;print.
        </>
      )
    },
    {
      number: '02',
      title: `$${VOLUME_OFFER.price} instead of ${COMPETITOR_PRICE_LABEL} for more\u00a0documents`,
      description: (
        <>
          DocRaptor {COMPETITOR_PLAN} is <b>{COMPETITOR_OFFER}/month</b>.
          Microlink {VOLUME_OFFER.name} is <b>{VOLUME_OFFER.offer}/month</b>:{' '}
          {EXTRA_VOLUME} more documents for <b>{MONTHLY_SAVING} less</b>{' '}
          per&nbsp;month.
        </>
      )
    },
    {
      number: '03',
      title: `$${VOLUME_OFFER.perThousand} per 1,000 PDFs, not\u00a0$${COMPETITOR_PER_THOUSAND}`,
      description: (
        <>
          Both count one unit per document, whatever it weighs. With each plan
          used in full, a DocRaptor {COMPETITOR_PLAN} document costs about{' '}
          <b>{PER_DOCUMENT_RATIO}× as much</b> as a Microlink{' '}
          {VOLUME_OFFER.name}&nbsp;one.
        </>
      )
    },
    {
      number: '04',
      title: 'Word, Excel and PowerPoint URLs\u00a0too',
      description: (
        <>
          Point Microlink at a <b>.docx, .xlsx or .pptx URL</b> and the same{' '}
          <i>pdf</i> parameter returns a PDF of the document, with no conversion
          step on your side. {OFFICE_FIDELITY}
        </>
      )
    },
    {
      number: '05',
      title: 'Screenshots and markdown, which DocRaptor does not\u00a0make',
      description: (
        <>
          DocRaptor returns PDF and Excel files. The same Microlink request can
          also return a <b>screenshot</b>, <b>metadata</b> or <b>markdown</b> of
          the page, and an <b>MCP server</b> exposes it to AI&nbsp;agents.
        </>
      )
    }
  ]
}

export const PRICE_COMPARISON = {
  title: (
    <AlternativePricingTitle
      lead={'More\u00a0documents.'}
      highlight={`${MONTHLY_SAVING} less per\u00a0month.`}
    />
  ),
  caption: `Both count one unit per document. Microlink ${VOLUME_OFFER.name}: ${
    VOLUME_OFFER.volumeLabel
  } for $${
    VOLUME_OFFER.price
  }\u00a0per\u00a0month. DocRaptor ${COMPETITOR_PLAN}: ${formatNumber(
    COMPETITOR_VOLUME
  )} for ${COMPETITOR_PRICE_LABEL}\u00a0per\u00a0month.`,
  microlink: {
    plan: VOLUME_OFFER.plan,
    cta: 'alternative-docraptor:pricing',
    secondaryHref: '/pdf',
    secondaryLabel: 'Explore the PDF API',
    items: [
      'Chromium with JavaScript on by\u00a0default',
      'Office documents, screenshots and metadata\u00a0included'
    ]
  },
  competitor: {
    name: `DocRaptor ${COMPETITOR_PLAN}`,
    price: COMPETITOR_PRICE,
    quota: COMPETITOR_VOLUME,
    unit: 'documents',
    items: [
      'Prince print engine, JavaScript\u00a0opt\u2011in',
      `${COMPETITOR_SYNC_TIMEOUT_MINUTES}\u00a0minute sync timeout, ${COMPETITOR_ASYNC_TIMEOUT_MINUTES}\u00a0minutes\u00a0async`,
      'Monthly plans\u00a0only'
    ],
    source: PRICING_URL,
    checkedAt: CHECKED_AT
  },
  note: `For smaller volumes, DocRaptor ${MID_PLAN} is ${formatPrice(
    MID_PRICE
  )} for ${formatNumber(MID_VOLUME)} documents. Microlink ${
    MID_OFFER.name
  } is $${MID_OFFER.price} for\u00a0${MID_OFFER.volumeLabel}.`
}

export const COMPARISON = {
  caption: (
    <>
      Every DocRaptor cell comes from docraptor.com and its{' '}
      <Link href={PRICING_URL} rel='nofollow'>
        pricing&nbsp;page
      </Link>
      .
    </>
  ),
  columns: ['Microlink', 'DocRaptor'],
  rows: pdfComparisonRows('docraptor', {
    free: `${COMPETITOR_FREE_DOCUMENTS} documents/month`,
    url: true,
    layout: {
      value: 'Partial',
      note: 'DocRaptor sets page size in CSS, not API\u00a0parameters.'
    },
    more: {
      value: false,
      note: 'DocRaptor outputs XLS and XLSX, but no screenshots or\u00a0markdown.'
    },
    html: true,
    headerFooter: {
      value: true,
      note: 'DocRaptor writes them in CSS paged\u00a0media.'
    },
    encryption: true,
    webhooks: true
  }),
  competitorKey: 'docraptor',
  lastVerified: LAST_VERIFIED
}

export const HONESTY = {
  title: (
    <>
      When <GradientText>DocRaptor</GradientText> is the better&nbsp;pick.
    </>
  ),
  caption:
    'DocRaptor wins on print typography, encryption, compliance, raw HTML input, Excel output and longer async\u00a0renders.',
  items: [
    {
      title: 'Print typography with CSS paged\u00a0media',
      description:
        'Prince handles running headers and footers, page numbers and tables of contents from CSS. For books, reports and contracts written for print, that layout control is hard to\u00a0match.'
    },
    {
      title: 'Encryption and print\u00a0restrictions',
      description:
        'Encrypt the output, set user and owner passwords, and disallow printing. Microlink returns the PDF as Chromium prints\u00a0it.'
    },
    {
      title: 'SOC\u00a02, HIPAA and\u00a0GDPR',
      description:
        'DocRaptor lists SOC\u00a02, HIPAA and GDPR compliance and a 99.99% uptime\u00a0guarantee.'
    },
    {
      title: 'Raw HTML\u00a0input',
      description:
        'Send the HTML itself, not a URL. Useful for invoices and statements your app renders on the fly. Microlink only takes a URL it can reach, with cookies or headers for pages behind a\u00a0login.'
    },
    {
      title: 'Excel output and hosted\u00a0documents',
      description:
        'XLS and XLSX output from the same API, and hosted\u00a0documents.'
    },
    {
      title: 'Longer async\u00a0renders',
      description: `Long documents run async for up to ${COMPETITOR_ASYNC_TIMEOUT_MINUTES}\u00a0minutes. Microlink gives each background run ${DETACHED_REQUEST_TIMEOUT_MINUTES}\u00a0minutes and prints the PDF in one\u00a0pass.`
    }
  ]
}

export const FAQ_CAPTION =
  'Rendering engines, JavaScript, price at each volume, migration and when DocRaptor is still the right\u00a0call.'

export const FAQ_ITEMS = [
  {
    question: 'Does DocRaptor run JavaScript?',
    text: 'Only when you turn it on. DocRaptor renders with Prince, a print engine where JavaScript is opt-in. Microlink loads the page in Chromium with JavaScript on by default, and can click, inject CSS or JS and wait for a selector before it prints.',
    answer: (
      <>
        <div>
          Only when you turn it on. DocRaptor renders with <b>Prince</b>, a
          print engine where JavaScript is&nbsp;opt&#8209;in.
        </div>
        <div>
          Microlink loads the page in <b>Chromium with JavaScript on</b> by
          default, and can click, inject CSS or JS and wait for a selector
          before it&nbsp;prints.
        </div>
      </>
    )
  },
  {
    question: `What do ${formatNumber(
      COMPETITOR_VOLUME
    )} PDFs a month cost on each?`,
    text: `DocRaptor ${COMPETITOR_PLAN} is ${COMPETITOR_PRICE_LABEL} a month for ${formatNumber(
      COMPETITOR_VOLUME
    )} documents, $${COMPETITOR_PER_THOUSAND} per 1,000. Microlink ${
      VOLUME_OFFER.name
    } is $${VOLUME_OFFER.price} a month for ${
      VOLUME_OFFER.volumeLabel
    } requests, $${
      VOLUME_OFFER.perThousand
    } per 1,000 if you use them all. Both count one unit per document, so the gap holds whatever the PDFs weigh.`,
    answer: (
      <>
        <div>
          DocRaptor {COMPETITOR_PLAN} is <b>{COMPETITOR_PRICE_LABEL}/month</b>{' '}
          for {formatNumber(COMPETITOR_VOLUME)} documents, $
          {COMPETITOR_PER_THOUSAND} per 1,000. Microlink {VOLUME_OFFER.name} is{' '}
          <b>${VOLUME_OFFER.price}/month</b> for {VOLUME_OFFER.volumeLabel}{' '}
          requests, ${VOLUME_OFFER.perThousand} per 1,000 if you use
          them&nbsp;all.
        </div>
        <div>
          Both count one unit per document, so the gap holds whatever the
          PDFs&nbsp;weigh.
        </div>
      </>
    )
  },
  {
    question: 'What about lower volumes?',
    text: `DocRaptor ${ENTRY_PLAN} is ${formatPrice(
      ENTRY_PRICE
    )} a month for ${formatNumber(
      ENTRY_VOLUME
    )} documents ($${ENTRY_PER_THOUSAND} per 1,000, ${formatPrice(
      ENTRY_OVERAGE
    )} each after that), and ${MID_PLAN} is ${formatPrice(
      MID_PRICE
    )} for ${formatNumber(
      MID_VOLUME
    )} ($${MID_PER_THOUSAND} per 1,000, ${formatPrice(
      MID_OVERAGE
    )} each after that). Microlink ${ENTRY_PDF_OFFER.name} is $${
      ENTRY_PDF_OFFER.price
    } a month for ${ENTRY_PDF_OFFER.volumeLabel} requests and ${
      MID_OFFER.name
    } is $${MID_OFFER.price} for ${
      MID_OFFER.volumeLabel
    }, ${MID_SAVING} less than ${MID_PLAN}. Up to ${ENTRY_VOLUME} documents a month, DocRaptor ${ENTRY_PLAN} costs ${ENTRY_EXTRA_COST} less than ${
      ENTRY_PDF_OFFER.name
    }. Microlink’s free plan gives ${FREE_PLAN_REQUESTS_PER_DAY} requests/day, renews daily, no credit card.`,
    answer: (
      <>
        <div>
          DocRaptor {ENTRY_PLAN} is <b>{formatPrice(ENTRY_PRICE)}/month</b> for{' '}
          {formatNumber(ENTRY_VOLUME)} documents (${ENTRY_PER_THOUSAND} per
          1,000, {formatPrice(ENTRY_OVERAGE)} each after that), and {MID_PLAN}{' '}
          is <b>{formatPrice(MID_PRICE)}/month</b> for{' '}
          {formatNumber(MID_VOLUME)} (${MID_PER_THOUSAND} per 1,000,{' '}
          {formatPrice(MID_OVERAGE)} each after&nbsp;that).
        </div>
        <div>
          Microlink {ENTRY_PDF_OFFER.name} is{' '}
          <b>${ENTRY_PDF_OFFER.price}/month</b> for{' '}
          {ENTRY_PDF_OFFER.volumeLabel} requests and {MID_OFFER.name} is{' '}
          <b>${MID_OFFER.price}/month</b> for {MID_OFFER.volumeLabel},{' '}
          {MID_SAVING} less than {MID_PLAN}. Up to {ENTRY_VOLUME} documents a
          month, DocRaptor {ENTRY_PLAN} costs {ENTRY_EXTRA_COST} less than{' '}
          {ENTRY_PDF_OFFER.name}. Microlink’s free plan gives{' '}
          {FREE_PLAN_REQUESTS_PER_DAY} requests/day, renews daily, no
          credit&nbsp;card.
        </div>
      </>
    )
  },
  {
    question: 'Is Microlink a fit for print documents like books or contracts?',
    text: 'Often not. DocRaptor supports CSS paged media through Prince: running headers and footers, page numbers and tables of contents. Microlink exposes paper size, margins, scale, orientation, page ranges, print or screen CSS and header and footer templates with page numbers. Microlink fits when the source is a live web page.',
    answer: (
      <>
        <div>
          Often not. DocRaptor supports <b>CSS paged media</b> through Prince:
          running headers and footers, page numbers and tables of contents.
        </div>
        <div>
          Microlink exposes paper size, margins, scale, orientation, page
          ranges, print or screen CSS and header and footer templates with page
          numbers. Microlink fits when the source is a live web&nbsp;page.
        </div>
      </>
    )
  },
  {
    question: 'Can I send raw HTML to Microlink like I do with DocRaptor?',
    text: 'No. Microlink renders a URL it can reach, so HTML your app generates has to be served at a URL first. If every document starts as an HTML string, DocRaptor fits that flow better.',
    answer: (
      <>
        <div>
          No. Microlink renders a <b>URL it can reach</b>, so HTML your app
          generates has to be served at a URL&nbsp;first.
        </div>
        <div>
          If every document starts as an HTML string, DocRaptor fits that flow
          better.
        </div>
      </>
    )
  },
  LONG_DOCUMENT_FAQ,
  {
    question: 'How do I try Microlink without paying?',
    text: `Microlink gives you ${FREE_PLAN_REQUESTS_PER_DAY} requests/day, renews daily, no credit card, ${FREE_PLAN_SCOPE}. DocRaptor gives ${COMPETITOR_FREE_DOCUMENTS} documents a month, plus unlimited watermarked test documents with its public test key.`,
    answer: (
      <>
        <div>
          Microlink gives you <b>{FREE_PLAN_REQUESTS_PER_DAY} requests/day</b>,
          renews daily, no credit card, {FREE_PLAN_SCOPE}.
        </div>
        <div>
          DocRaptor gives {COMPETITOR_FREE_DOCUMENTS} documents a month, plus
          unlimited watermarked test documents with its public test&nbsp;key.
        </div>
      </>
    )
  },
  {
    question: 'How much work is it to move from DocRaptor?',
    text: 'For URL sources, send the same URL to Microlink with pdf=true and set paper size and margins with pdf.format and pdf.margin. Layout that lives in CSS paged media rules, such as running headers or a table of contents, will not carry over, so check those documents first.',
    answer: (
      <>
        <div>
          For URL sources, send the same URL to Microlink with <i>pdf=true</i>{' '}
          and set paper size and margins with <i>pdf.format</i> and{' '}
          <i>pdf.margin</i>.
        </div>
        <div>
          Layout that lives in CSS paged media rules, such as running headers or
          a table of contents, will not carry over, so check those documents
          first. Start from the{' '}
          <Link href='/docs/guides/pdf'>PDF&nbsp;guide</Link>.
        </div>
      </>
    )
  }
]

export const CTA = {
  caption:
    'Print a live URL or office document to PDF in Chromium, and add screenshots, metadata or markdown when you need\u00a0them.',
  cta: 'alternative-docraptor:footer-cta',
  links: [
    { href: '/pdf', label: 'Explore the PDF API' },
    { href: '/docs/guides/pdf', label: 'Read the PDF guide' }
  ]
}

export const META = {
  title: 'DocRaptor Alternative That Renders the Page a Browser Sees',
  description: `DocRaptor prints with Prince, JavaScript opt-in. Microlink renders the live page in Chromium with scripts on. ${ENTRY_PDF_OFFER.name} is ${ENTRY_PDF_OFFER.offer} a month.`
}

export const STRUCTURED = alternativeStructured({
  slug: 'docraptor',
  name: 'DocRaptor Alternative That Renders the Page a Browser Sees |\u00a0Microlink',
  description: META.description,
  currency: 'USD',
  faqItems: FAQ_ITEMS
})
