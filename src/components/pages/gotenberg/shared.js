import React from 'react'

import { Link } from 'components/elements/Link'
import { LONG_DOCUMENT_FAQ } from 'components/pages/pdf/long-document-faq'
import {
  FREE_PLAN_REQUEST_TIMEOUT_SECONDS,
  PRO_PLAN_REQUEST_TIMEOUT_SECONDS
} from 'helpers/plan-timeouts'
import Text from 'components/elements/Text'
import {
  GradientText,
  faqPageStructured,
  formatCheckedAt
} from 'components/patterns/ProductStory'
import { FREE_PLAN_REQUESTS_PER_DAY } from 'helpers/free-tier'
import { formatNumber } from 'helpers/format-number'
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

const COMPETITOR_VERSION = 'v9.12.0'
const COMPETITOR_STARS = '13.7k'
const COMPETITOR_PULLS = '100M+'
export const CHROMIUM_CONCURRENT_CONVERSIONS = 6
const CHROMIUM_RESTART_AFTER = 100
const COMPETITOR_TIMEOUT_SECONDS = 30
const DENY_PRIVATE_IPS_FLAG = '--chromium-deny-private-ips'
const SITE_URL = 'https://gotenberg.dev'
const REPOSITORY_URL = 'https://github.com/gotenberg/gotenberg'
const PAGE_URL = 'https://microlink.io/alternative/gotenberg'

const CHECKED_AT = '2026-12-03'
export const LAST_VERIFIED = formatCheckedAt(CHECKED_AT)

export const HERO = {
  competitor: 'Gotenberg',
  tagline: 'with no containers to\u00a0run',
  description: `Gotenberg is Chromium and LibreOffice conversion in a Docker image you host, size and harden. Microlink runs the browsers for you, one request per PDF: ${MICROLINK_PDF_OFFER} a\u00a0month.`,
  cta: 'alternative-gotenberg:hero',
  ctaLabel: 'Get your free API key',
  secondaryHref: '/pdf',
  secondaryLabel: 'Explore the PDF API',
  examplesLabel: 'PDF examples',
  examples: PDF_HERO_EXAMPLES
}

export const WHY_SWITCH = {
  caption: (
    <>
      Gotenberg is free software, but you run the fleet. Why teams hand that
      work to&nbsp;Microlink.
    </>
  ),
  items: [
    {
      number: '01',
      title: 'No containers to\u00a0size',
      description: (
        <>
          One Gotenberg container runs one Chromium that handles{' '}
          <b>{CHROMIUM_CONCURRENT_CONVERSIONS} conversions at once</b>, and
          LibreOffice converts <b>one file at a time</b>. More traffic means
          more containers to size and keep healthy. On Microlink there are no
          containers to size or&nbsp;monitor.
        </>
      )
    },
    {
      number: '02',
      title: 'Browser health is not your\u00a0job',
      description: (
        <>
          Gotenberg restarts Chromium every{' '}
          <b>{CHROMIUM_RESTART_AFTER} conversions</b> by default, and keeping it
          healthy under load is on you. Microlink runs the browsers behind
          each&nbsp;request.
        </>
      )
    },
    {
      number: '03',
      title: 'No SSRF hardening to get\u00a0right',
      description: (
        <>
          A Gotenberg instance reaches <b>private IPs by default</b>:{' '}
          <i>{DENY_PRIVATE_IPS_FLAG}</i> is false unless you set it. If it
          renders URLs your users send, locking it down is your work. Microlink
          never renders a private network&nbsp;address.
        </>
      )
    },
    {
      number: '04',
      title: 'A CDN URL and more than\u00a0PDFs',
      description: (
        <>
          Microlink serves each PDF from a <b>CDN URL</b>, and the same key
          returns a <b>screenshot</b>, <b>metadata</b> or <b>markdown</b> of the
          page, with an <b>MCP server</b> for&nbsp;agents.
        </>
      )
    }
  ]
}

export const PRICING_CAPTION = (
  <Text>
    Gotenberg costs nothing to download; the servers that run it bill every
    month. Microlink charges one request per <Link href='/pdf'>PDF</Link>,
    whatever it weighs: {formatNumber(MICROLINK_PDF_VOLUME)} for $
    {MICROLINK_PDF_PRICE} a month, ${MICROLINK_PDF_PER_THOUSAND} per&nbsp;1,000,
    with no containers to keep&nbsp;up.
  </Text>
)

export const COMPARISON = {
  caption: (
    <>
      Every Gotenberg cell comes from{' '}
      <Link href={SITE_URL} rel='nofollow'>
        gotenberg.dev
      </Link>{' '}
      and the{' '}
      <Link href={REPOSITORY_URL} rel='nofollow'>
        Gotenberg&nbsp;repository
      </Link>{' '}
      ({COMPETITOR_VERSION}).
    </>
  ),
  columns: ['Microlink', 'Gotenberg'],
  rows: [
    ...pdfComparisonRows('gotenberg', {
      free: {
        value: 'Free, MIT',
        note: 'Self-hosted only, with no hosted offering. You pay for the servers that run\u00a0it.'
      },
      url: true,
      office: {
        value: 'Upload',
        note: 'LibreOffice converts uploaded files, one at a time per\u00a0container.'
      },
      more: {
        value: 'Partial',
        note: 'Gotenberg also returns PNG, JPEG and WebP\u00a0screenshots.'
      },
      html: {
        value: true,
        note: 'HTML and Markdown files are sent in the\u00a0request.'
      },
      headerFooter: {
        value: true,
        note: 'Gotenberg takes them as header.html and footer.html\u00a0files.'
      },
      watermark: {
        value: true,
        note: 'Gotenberg adds them as a\u00a0stamp.'
      },
      encryption: true,
      pdfa: {
        value: true,
        note: 'PDF/A and PDF/UA, plus digital\u00a0signatures.'
      },
      merge: {
        value: true,
        note: 'Merge and split as PDF\u00a0stages.'
      },
      webhooks: true
    }),
    {
      feature: 'Private network targets\u00a0blocked',
      microlink: true,
      gotenberg: 'Opt\u2011in',
      note: `Microlink never renders a private network address. Gotenberg reaches private IPs until ${DENY_PRIVATE_IPS_FLAG} is\u00a0set.`
    },
    {
      feature: 'Runs inside your\u00a0network',
      microlink: false,
      gotenberg: true,
      note: 'With Gotenberg, documents never leave your\u00a0infrastructure.'
    },
    {
      feature: 'Open source you can\u00a0fork',
      microlink: 'Partial',
      gotenberg: true,
      note: 'Microlink’s core (Metascraper, MQL, Browserless) is MIT. Gotenberg is MIT licensed as a whole on\u00a0GitHub.'
    }
  ],
  competitorKey: 'gotenberg',
  lastVerified: LAST_VERIFIED
}

export const HONESTY = {
  title: (
    <>
      When <GradientText>Gotenberg</GradientText> is the better&nbsp;pick.
    </>
  ),
  caption:
    'Gotenberg wins on cost at scale, privacy, input formats, PDF post-processing, headers, footers and webhooks, and openness.',
  items: [
    {
      title: 'Very high volume on containers you already\u00a0run',
      description:
        'If your team already runs a container platform, very high volume can cost less on your own nodes than a hosted API billed per request. Count the hours spent sizing, monitoring and hardening it before you\u00a0decide.'
    },
    {
      title: 'Documents that never leave your\u00a0network',
      description:
        'Gotenberg runs where you put it, so contracts, invoices and internal pages are converted without crossing your perimeter. Microlink renders the URLs you send on its own\u00a0infrastructure.'
    },
    {
      title: 'Raw HTML, Markdown and office\u00a0files',
      description:
        'Send HTML or Markdown your app generates, or an office file for LibreOffice, and get a PDF back. Microlink only takes a URL it can reach, with cookies or headers for pages behind a\u00a0login.'
    },
    {
      title: 'Merge, split, encrypt, stamp and\u00a0sign',
      description:
        'PDF stages merge and split files, add passwords and stamps, produce PDF/A and PDF/UA, and sign documents. Microlink has none of\u00a0these.'
    },
    {
      title: 'Headers, footers and\u00a0webhooks',
      description:
        'Chromium conversions take header and footer HTML, and long jobs can report back to a webhook instead of holding the request\u00a0open.'
    },
    {
      title: 'Open source you can audit and\u00a0fork',
      description: `MIT licensed, about ${COMPETITOR_STARS} GitHub stars and ${COMPETITOR_PULLS} Docker pulls. Read the code, patch it and ship your own build when you need\u00a0to.`
    }
  ]
}

export const FAQ_CAPTION =
  'Running costs, concurrency, URL safety, office files and when Gotenberg is still the right\u00a0call.'

export const FAQ_ITEMS = [
  {
    question: 'Is Gotenberg free?',
    text: 'The software is. Gotenberg is MIT licensed and ships as a Docker image with no hosted offering, so the cost is the servers that run it and the time spent operating them. Microlink is a hosted API: one request per PDF, with a free plan to start.',
    answer: (
      <>
        <div>
          The software is. Gotenberg is <b>MIT licensed</b> and ships as a
          Docker image with no hosted offering, so the cost is the servers that
          run it and the time spent operating&nbsp;them.
        </div>
        <div>
          Microlink is a hosted API: <b>one request per PDF</b>, with a free
          plan to&nbsp;start.
        </div>
      </>
    )
  },
  {
    question: 'How many PDFs can one Gotenberg container convert at once?',
    text: `${CHROMIUM_CONCURRENT_CONVERSIONS} Chromium conversions at a time, while LibreOffice converts one file at a time. Chromium restarts every ${CHROMIUM_RESTART_AFTER} conversions by default, and the API times out after ${COMPETITOR_TIMEOUT_SECONDS} seconds by default. More traffic means more containers to run and pay for. Microlink publishes no conversions-per-minute or concurrency figure, and each request has a ${PRO_PLAN_REQUEST_TIMEOUT_SECONDS} second timeout on Pro and ${FREE_PLAN_REQUEST_TIMEOUT_SECONDS} seconds on the free plan.`,
    answer: (
      <>
        <div>
          <b>{CHROMIUM_CONCURRENT_CONVERSIONS} Chromium conversions</b> at a
          time, while LibreOffice converts <b>one file at a time</b>. Chromium
          restarts every {CHROMIUM_RESTART_AFTER} conversions by default, and
          the API times out after {COMPETITOR_TIMEOUT_SECONDS}&nbsp;seconds
          by&nbsp;default.
        </div>
        <div>More traffic means more containers to run and pay&nbsp;for.</div>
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
    question: 'Is it safe to render user URLs with Gotenberg?',
    text: `Only once you lock it down. Gotenberg reaches private IPs by default, because ${DENY_PRIVATE_IPS_FLAG} is false unless you set it, so an instance that renders URLs your users send can be pointed at your internal network. Microlink never renders a private network address.`,
    answer: (
      <>
        <div>
          Only once you lock it down. Gotenberg reaches <b>private IPs</b> by
          default, because <i>{DENY_PRIVATE_IPS_FLAG}</i> is false unless you
          set it, so an instance that renders URLs your users send can be
          pointed at your internal&nbsp;network.
        </div>
        <div>Microlink never renders a private network&nbsp;address.</div>
      </>
    )
  },
  {
    question:
      'Can Microlink convert office files like Gotenberg’s LibreOffice module?',
    text: `Yes, from a URL. Pass the URL of a .docx, .xlsx or .pptx file with pdf=true and Microlink returns a PDF. ${OFFICE_FIDELITY} Gotenberg runs LibreOffice next to your own systems, which suits documents that are not public.`,
    answer: (
      <>
        <div>
          Yes, from a URL. Pass the URL of a <b>.docx, .xlsx or .pptx</b> file
          with <i>pdf=true</i> and Microlink returns a&nbsp;PDF.{' '}
          {OFFICE_FIDELITY}
        </div>
        <div>
          Gotenberg runs LibreOffice next to your own systems, which suits
          documents that are not&nbsp;public.
        </div>
      </>
    )
  },
  {
    question: 'Can I send raw HTML or Markdown to Microlink?',
    text: 'No. Microlink renders a URL it can reach, so HTML your app generates has to be served at a URL first. If your PDFs start as HTML strings or Markdown files, Gotenberg fits that flow better.',
    answer: (
      <>
        <div>
          No. Microlink renders a <b>URL it can reach</b>, so HTML your app
          generates has to be served at a URL&nbsp;first.
        </div>
        <div>
          If your PDFs start as HTML strings or Markdown files, Gotenberg fits
          that flow&nbsp;better.
        </div>
      </>
    )
  },
  {
    question: 'Does Microlink merge, split, encrypt or sign PDFs?',
    text: 'No. Microlink has no merge, watermark, encryption, PDF/A or webhook options, and no header and footer templates. Gotenberg covers all of them, plus split, PDF/UA and signing. If your pipeline post-processes every PDF, that is a real reason to stay.',
    answer: (
      <>
        <div>
          No. Microlink has no merge, watermark, encryption, PDF/A or webhook
          options, and no header and footer&nbsp;templates.
        </div>
        <div>
          Gotenberg covers all of them, plus split, PDF/UA and signing. If your
          pipeline post-processes every PDF, that is a real reason to&nbsp;stay.
        </div>
      </>
    )
  },
  LONG_DOCUMENT_FAQ,
  {
    question: 'How do I try Microlink without paying?',
    text: `Microlink gives you ${FREE_PLAN_REQUESTS_PER_DAY} requests/day, renews daily, no credit card, ${FREE_PLAN_SCOPE}. Point it at the URL you convert with Gotenberg today and compare the PDF.`,
    answer: (
      <>
        <div>
          Microlink gives you <b>{FREE_PLAN_REQUESTS_PER_DAY} requests/day</b>,
          renews daily, no credit card, {FREE_PLAN_SCOPE}.
        </div>
        <div>
          Point it at the URL you convert with Gotenberg today and compare
          the&nbsp;PDF. Start from the{' '}
          <Link href='/docs/guides/pdf'>PDF&nbsp;guide</Link>.
        </div>
      </>
    )
  }
]

export const FAQ_STRUCTURED = faqPageStructured(FAQ_ITEMS)

export const CTA = {
  caption:
    'Turn a web page or office file URL into a PDF with one request, and leave the containers, browser health and private-IP hardening to\u00a0us.',
  cta: 'alternative-gotenberg:footer-cta',
  links: [
    { href: '/pdf', label: 'Explore the PDF API' },
    { href: '/docs/guides/pdf', label: 'Read the PDF guide' }
  ]
}

export const META = {
  title: 'Gotenberg Alternative: Hosted PDF Conversion, No Containers',
  description:
    'Gotenberg is free, but you size, monitor and harden the containers. Microlink turns a web page or office file URL into a PDF.'
}

export const STRUCTURED = [
  {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    name: `${META.title} |\u00a0Microlink`,
    description: META.description,
    url: PAGE_URL,
    about: {
      '@type': 'Thing',
      name: 'Gotenberg',
      sameAs: SITE_URL
    },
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

export const TRADEMARKS =
  'Gotenberg is a trademark of its owner. Microlink is not affiliated with or endorsed by the Gotenberg project. Details about Gotenberg come from its public documentation and repository and may have changed since they were checked.'
