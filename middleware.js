import {
  cardUrl,
  DESIGN_MD_PATHS,
  siteOf,
  withCardImage
} from './src/helpers/design-md-card.js'

const BILLING_URL = 'https://dashboard.microlink.io/billing'
const PAYMENT_PATHS = ['/payment/update', '/payment/update.md']

export const config = {
  matcher: [...PAYMENT_PATHS, ...DESIGN_MD_PATHS]
}

const withDesignMdCard = (request, url) => {
  const site = siteOf(url.searchParams.get('url'))
  if (!site) return
  return fetch(new URL(url.pathname, url), {
    headers: { accept: request.headers.get('accept') ?? 'text/html' }
  })
    .then(async page => {
      if (!page.ok) return
      const html = withCardImage(await page.text(), cardUrl(site))
      const headers = new Headers(page.headers)
      headers.delete('content-length')
      headers.delete('content-encoding')
      return new Response(html, { status: page.status, headers })
    })
    .catch(() => undefined)
}

export default function middleware (request) {
  const url = new URL(request.url)
  if (PAYMENT_PATHS.includes(url.pathname)) {
    return Response.redirect(BILLING_URL, 302)
  }
  if (DESIGN_MD_PATHS.includes(url.pathname)) {
    return withDesignMdCard(request, url)
  }
}
