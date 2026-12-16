import { isbot } from 'isbot'
import {
  cardUrl,
  DESIGN_MD_PATH,
  siteOf,
  withCardImage
} from './src/helpers/design-md-card.js'

const BILLING_URL = 'https://dashboard.microlink.io/billing'
const PAYMENT_PATHS = ['/payment/update', '/payment/update.md']
const PAGE_FETCH_TIMEOUT = 1500
const STALE_HEADERS = [
  'content-length',
  'content-encoding',
  'transfer-encoding',
  'connection',
  'etag'
]

export const config = {
  matcher: ['/payment/update', '/payment/update.md', '/tools/design-md']
}

const HTML_RANGES = new Set(['text/html', 'text/*', '*/*'])

const acceptsHtml = accept =>
  !accept ||
  accept.split(',').some(range => {
    const [type, ...params] = range
      .toLowerCase()
      .split(';')
      .map(part => part.trim())
    const quality = params.find(param => param.startsWith('q='))
    return HTML_RANGES.has(type) && (!quality || Number(quality.slice(2)) > 0)
  })

const isLinkPreview = request => {
  const accept = request.headers.get('accept') ?? ''
  return (
    request.method === 'GET' &&
    isbot(request.headers.get('user-agent')) &&
    !accept.includes('text/markdown') &&
    acceptsHtml(accept)
  )
}

const withDesignMdCard = (request, url) => {
  const site = siteOf(url.searchParams.get('url'))
  if (!site || !isLinkPreview(request)) return
  return fetch(new URL(url.pathname, url), {
    headers: { accept: 'text/html' },
    redirect: 'manual',
    signal: AbortSignal.timeout(PAGE_FETCH_TIMEOUT)
  })
    .then(async page => {
      if (!page.ok) return
      const html = withCardImage(await page.text(), cardUrl(site))
      const headers = new Headers(page.headers)
      for (const name of STALE_HEADERS) headers.delete(name)
      return new Response(html, { status: page.status, headers })
    })
    .catch(() => undefined)
}

export default function middleware (request) {
  const url = new URL(request.url)
  if (PAYMENT_PATHS.includes(url.pathname)) {
    return Response.redirect(BILLING_URL, 302)
  }
  if (url.pathname === DESIGN_MD_PATH) {
    return withDesignMdCard(request, url)
  }
}
