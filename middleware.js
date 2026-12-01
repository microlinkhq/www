const BILLING_URL = 'https://dashboard.microlink.io/billing'

export const config = {
  matcher: ['/payment/update', '/payment/update.md']
}

export default function middleware (request) {
  const { pathname } = new URL(request.url)
  if (!config.matcher.includes(pathname)) return
  return Response.redirect(BILLING_URL, 302)
}
