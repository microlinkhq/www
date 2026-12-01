const BILLING_URL = 'https://dashboard.microlink.io/billing'

const PAYMENT_UPDATE_PATHS = ['/payment/update', '/payment/update.md']

export default function middleware (request) {
  const { pathname } = new URL(request.url)
  if (!PAYMENT_UPDATE_PATHS.includes(pathname)) return
  return Response.redirect(BILLING_URL, 302)
}

export const config = {
  matcher: PAYMENT_UPDATE_PATHS
}
