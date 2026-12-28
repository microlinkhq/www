import {
  AD_KEYS,
  CLICK_ID_KEYS,
  UTM_KEYS,
  hasUtms,
  normalizePath,
  parseUtms,
  pickUtms,
  truncate,
  validClickId,
  validVisitId
} from './attribution'

export const DASHBOARD_URL = 'https://dashboard.microlink.io'
export const SIGNUP_PATH = '/signup'
export const LOGIN_PATH = '/login'

const ACCOUNT_ENTRY_PATHS = [SIGNUP_PATH, LOGIN_PATH]

export const PRODUCTS = [
  'screenshot',
  'pdf',
  'metadata',
  'extract',
  'function',
  'search',
  'other'
]

const SCREENSHOT_COMPETITORS = [
  'apiflash',
  'cloudflare',
  'screenshotapi',
  'screenshotlayer',
  'screenshotmachine',
  'screenshotone',
  'thumio',
  'url2png',
  'urlbox'
]

const PDF_COMPETITORS = [
  'convertapi',
  'docraptor',
  'gotenberg',
  'pdfcrowd',
  'pdfshift'
]

export const PATH_PRODUCTS = {
  screenshot: [
    '/screenshot',
    '/tools/website-screenshot',
    '/tools/tweet-screenshot',
    '/tools/html-to-image',
    '/benchmarks/screenshot-api',
    '/extensions/chrome/website-screenshot',
    '/use-cases/website-screenshot',
    '/docs/guides/screenshot',
    '/docs/api/parameters/screenshot',
    ...SCREENSHOT_COMPETITORS.map(slug => `/alternative/${slug}`)
  ],
  pdf: [
    '/pdf',
    '/tools/website-to-pdf',
    '/extensions/chrome/website-pdf',
    '/use-cases/website-to-pdf',
    '/docs/guides/pdf',
    '/docs/api/parameters/pdf',
    ...PDF_COMPETITORS.map(slug => `/alternative/${slug}`)
  ],
  metadata: [
    '/metadata',
    '/brand',
    '/tools/design-md',
    '/docs/api/parameters/brand',
    '/insights',
    '/link-preview',
    '/embed',
    '/tools/embed-url',
    '/tools/sharing-debugger',
    '/tools/linkedin-post-inspector',
    '/extensions/chrome/sharing-debugger',
    '/use-cases/website-metadata',
    '/use-cases/social-media',
    '/docs/guides/metadata',
    '/docs/guides/embed',
    '/docs/guides/insights',
    '/docs/api/parameters/insights',
    '/alternative/embedly',
    '/alternative/iframely',
    '/alternative/renderkit',
    '/alternative/linkpreview',
    '/alternative/opengraph',
    '/alternative/context-dev',
    '/alternative/clearbit'
  ],
  extract: [
    '/markdown',
    '/html',
    '/text',
    '/file-conversion',
    '/tools/url-to-markdown',
    '/tools/image-extractor',
    '/tools/email-extractor',
    '/tools/phone-number-extractor',
    '/use-cases/website-to-markdown',
    '/use-cases/scraping',
    '/scraping',
    '/docs/guides/content-conversion',
    '/docs/guides/data-extraction',
    '/alternative/firecrawl',
    '/alternative/jina-reader'
  ],
  function: [
    '/function',
    '/features/function',
    '/docs/guides/function',
    '/docs/api/parameters/function'
  ],
  search: [
    '/search',
    '/use-cases/search-api',
    '/docs/guides/search',
    '/alternative/serpapi'
  ]
}

export const PATHS_WITHOUT_PRODUCT = [
  '/tools/sitemap',
  '/tools/video-downloader'
]

const PATH_PREFIXES = Object.entries(PATH_PRODUCTS)
  .flatMap(([product, prefixes]) => prefixes.map(prefix => [prefix, product]))
  .sort(([a], [b]) => b.length - a.length)

const matchesPrefix = (path, prefix) =>
  path === prefix || path.startsWith(`${prefix}/`)

export const productFromPath = pathname => {
  const path = normalizePath(pathname)
  const match = PATH_PREFIXES.find(([prefix]) => matchesPrefix(path, prefix))
  return match ? match[1] : undefined
}

const isProduct = value => PRODUCTS.includes(value)

const isRequestVolume = value => Number.isInteger(value) && value > 0

const isInternalRedirect = value =>
  typeof value === 'string' && value.startsWith('/') && !value.startsWith('//')

const encode = value =>
  encodeURIComponent(value).replace(/%2F/g, '/').replace(/%3A/g, ':')

export const eventLocation = pathname => {
  const [segment] = normalizePath(pathname).slice(1).split('/')
  return segment || 'home'
}

const cleanParam = (key, value) =>
  CLICK_ID_KEYS.includes(key) ? validClickId(value) : truncate(value)

export const dashboardParams = ({
  cta,
  product,
  redirect,
  requests,
  pathname,
  attribution,
  adClick,
  search
} = {}) => {
  const currentPath = normalizePath(pathname)
  const landing =
    attribution && attribution.landing
      ? normalizePath(attribution.landing)
      : currentPath
  const resolvedProduct = [
    product,
    productFromPath(currentPath),
    productFromPath(landing)
  ].find(isProduct)
  const utms = hasUtms(attribution) ? pickUtms(attribution) : parseUtms(search)

  const params = [
    ['from', landing],
    ['ref', attribution ? attribution.referrer_host : undefined],
    ['vid', attribution ? validVisitId(attribution.vid) : undefined],
    ['product', resolvedProduct],
    ...UTM_KEYS.map(key => [key, utms[key]]),
    ...[...CLICK_ID_KEYS, ...AD_KEYS].map(key => [
      key,
      adClick ? adClick[key] : undefined
    ]),
    ['cta', cta],
    ['redirect', isInternalRedirect(redirect) ? redirect : undefined],
    ['requests', isRequestVolume(requests) ? String(requests) : undefined]
  ]

  return params
    .map(([key, value]) => [key, cleanParam(key, value)])
    .filter(([, value]) => Boolean(value))
}

const splitOnce = (value, separator) => {
  const index = value.indexOf(separator)
  return index === -1
    ? [value, '']
    : [value.slice(0, index), value.slice(index + 1)]
}

export const dashboardPathname = dashboardPath =>
  splitOnce(splitOnce(dashboardPath, '#')[0], '?')[0]

const signupPageParams = (path, signupPage) =>
  signupPage && ACCOUNT_ENTRY_PATHS.includes(normalizePath(path))
    ? [['signup_page', normalizePath(signupPage)]]
    : []

export const dashboardUrl = (dashboardPath = '/', options = {}) => {
  const [pathAndQuery, hash] = splitOnce(dashboardPath, '#')
  const [path, destinationQuery] = splitOnce(pathAndQuery, '?')
  const destinationKeys = new Set(new URLSearchParams(destinationQuery).keys())
  const params = [
    ...dashboardParams(options),
    ...signupPageParams(path, options.signupPage)
  ]
  const query = [
    destinationQuery,
    ...params
      .filter(([key]) => !destinationKeys.has(key))
      .map(([key, value]) => `${key}=${encode(value)}`)
  ]
    .filter(Boolean)
    .join('&')
  return `${DASHBOARD_URL}${path}${query ? `?${query}` : ''}${
    hash ? `#${hash}` : ''
  }`
}

export const signupUrl = options => dashboardUrl(SIGNUP_PATH, options)

export const loginUrl = options => dashboardUrl(LOGIN_PATH, options)

export const dashboardPathFromHref = href => {
  if (typeof href !== 'string') return undefined
  let url
  try {
    url = new URL(href)
  } catch {
    return undefined
  }
  if (url.origin !== DASHBOARD_URL) return undefined
  const path = normalizePath(url.pathname)
  return `${path === '/' ? LOGIN_PATH : path}${url.search}${url.hash}`
}

export const withEmailHandoff = (href, email) => {
  const address = typeof email === 'string' ? email.trim() : ''
  if (!address) return href
  const [base] = splitOnce(href, '#')
  return `${base}#email=${encodeURIComponent(address)}`
}
