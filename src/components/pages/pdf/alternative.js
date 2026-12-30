import { FREE_PLAN_REQUESTS_PER_DAY } from 'helpers/free-tier'
import {
  DETACHED_REQUEST_TIMEOUT_MINUTES,
  FREE_PLAN_REQUEST_TIMEOUT_SECONDS,
  PAID_REQUEST_TIMEOUT_SPAN,
  MAX_PLAN_REQUEST_TIMEOUT_SECONDS
} from 'helpers/plan-timeouts'
import { formatNumber } from 'helpers/format-number'
import {
  DEFAULT_PLAN,
  planForVolume,
  pricePerThousand
} from 'helpers/pro-plans'

const pdfOfferOf = plan => {
  const price = plan.monthlyPrice.USD
  const volumeLabel = formatNumber(plan.reqsPerMonthTotal)
  return {
    plan,
    name: plan.name,
    price,
    volume: plan.reqsPerMonthTotal,
    volumeLabel,
    perThousand: pricePerThousand(plan, 'USD'),
    offer: `${volumeLabel} PDFs for $${price}`
  }
}

export const pdfOfferFor = volume => pdfOfferOf(planForVolume(volume))

export const ENTRY_PDF_OFFER = pdfOfferOf(DEFAULT_PLAN)

export const FREE_PLAN_SCOPE = `with proxy, headers and ttl, and a ${FREE_PLAN_REQUEST_TIMEOUT_SECONDS} second request timeout instead of up to ${MAX_PLAN_REQUEST_TIMEOUT_SECONDS}`

export const PDF_TIME_BUDGET = `A request you wait for has a ${PAID_REQUEST_TIMEOUT_SPAN} second timeout on paid plans, by plan, and ${FREE_PLAN_REQUEST_TIMEOUT_SECONDS} seconds on the free plan, and one sent with detach gets ${DETACHED_REQUEST_TIMEOUT_MINUTES}\u00a0minutes in the\u00a0background.`

export const OFFICE_FIDELITY =
  'Microlink converts the document to HTML and prints that, so the PDF keeps its text but not its original page layout.'

export const OFFICE_DOCUMENT_URL =
  'https://calibre-ebook.com/downloads/demos/demo.docx'

export const PDF_HERO_EXAMPLES = [
  {
    label: 'URL to PDF',
    mqlCode: {
      url: 'https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Media_queries/Printing',
      pdf: { format: 'A4', margin: '1cm' },
      meta: false
    }
  },
  {
    label: 'Word to PDF',
    mqlCode: {
      url: OFFICE_DOCUMENT_URL,
      pdf: true,
      meta: false
    }
  },
  {
    label: 'PDF and screenshot',
    mqlCode: {
      url: 'https://github.com/microlinkhq/browserless',
      pdf: true,
      screenshot: true
    }
  }
]

export const PDF_FEATURES = [
  {
    id: 'free',
    feature: 'Free\u00a0plan',
    microlink: `${FREE_PLAN_REQUESTS_PER_DAY} requests/day, renews daily, no credit card`
  },
  {
    id: 'url',
    feature: 'Live URL to\u00a0PDF',
    href: '/docs/api/parameters/pdf',
    microlink: true
  },
  {
    id: 'office',
    feature: 'Word, Excel and PowerPoint URLs to\u00a0PDF',
    note: 'Microlink prints the document through HTML: text, not page\u00a0layout.',
    microlink: true
  },
  {
    id: 'layout',
    feature: 'Paper size, margins, scale and page\u00a0ranges',
    href: '/docs/api/parameters/pdf',
    microlink: true
  },
  {
    id: 'media',
    feature: 'Print or screen\u00a0CSS',
    href: '/docs/api/parameters/mediaType',
    microlink: true
  },
  {
    id: 'cookies',
    feature: 'Custom cookies and\u00a0headers',
    href: '/docs/api/parameters/headers',
    microlink: true
  },
  {
    id: 'adblock',
    feature: 'Ad and cookie banner\u00a0blocking',
    href: '/docs/api/parameters/adblock',
    microlink: true
  },
  {
    id: 'more',
    feature: 'Screenshot, metadata and markdown from the same\u00a0API',
    microlink: true
  },
  {
    id: 'mcp',
    feature: 'MCP\u00a0server',
    microlink: true
  },
  {
    id: 'html',
    feature: 'Raw HTML\u00a0input',
    microlink: false
  },
  {
    id: 'headerFooter',
    feature: 'Header and footer\u00a0templates',
    href: '/docs/api/parameters/pdf/displayHeaderFooter',
    microlink: true
  },
  {
    id: 'watermark',
    feature: 'Watermarks',
    microlink: false
  },
  {
    id: 'encryption',
    feature: 'Password protection and\u00a0encryption',
    microlink: false
  },
  {
    id: 'pdfa',
    feature: 'PDF/A\u00a0output',
    microlink: false
  },
  {
    id: 'merge',
    feature: 'Merge\u00a0PDFs',
    microlink: false
  },
  {
    id: 'webhooks',
    feature: 'Async with\u00a0webhooks',
    href: '/docs/api/parameters/detach',
    note: 'Microlink runs one URL or a crawl of one site, and the webhook needs an API\u00a0key.',
    microlink: true
  },
  {
    id: 'storage',
    feature: 'Upload to your own\u00a0bucket',
    microlink: false
  }
]

const cellOf = value =>
  value !== null && typeof value === 'object' && 'value' in value
    ? value
    : { value }

export const pdfComparisonRows = (competitorKey, competitor) =>
  PDF_FEATURES.filter(({ id }) => id in competitor).map(({ id, ...row }) => {
    const { value, note } = cellOf(competitor[id])
    const notes = [row.note, note].filter(Boolean).join(' ')
    return { ...row, ...(notes && { note: notes }), [competitorKey]: value }
  })
