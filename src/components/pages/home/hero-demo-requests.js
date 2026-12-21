'use strict'

const FN_SNIPPET = "({ page }) => page.$$eval('a', els => els.map(a => a.href))"

const SITEMAP_RULES = {
  urls: {
    selectorAll: 'url',
    attr: {
      loc: { selector: 'loc', attr: 'text' },
      lastmod: { selector: 'lastmod', attr: 'text' }
    }
  },
  sitemaps: { selectorAll: 'sitemap loc', attr: 'text' }
}

const AMAZON_PRODUCT_RULES = {
  title: { selector: '#title', attr: 'text', type: 'title' },
  price: {
    selector: "input[name='items[0.base][customerVisiblePrice][amount]']",
    attr: 'value',
    type: 'number'
  },
  currency: {
    selector: "input[name='items[0.base][customerVisiblePrice][currencyCode]']",
    attr: 'value'
  },
  rating: {
    selector: '#acrPopover .a-icon-alt, #acrCustomerReviewLink .a-icon-alt',
    attr: 'text'
  },
  reviews: { selector: '#acrCustomerReviewLink [aria-label]', attr: 'text' },
  image: { selector: '#landingImage, #main-image', attr: 'src', type: 'image' }
}

const REQUEST_OPTS = {
  screenshot: { screenshot: true },
  animated: { screenshot: { animated: true } },
  preview: {},
  embed: { iframe: true },
  markdown: {
    data: { markdown: { attr: 'markdown', toc: false } },
    meta: false
  },
  html: { data: { html: { attr: 'html' } }, meta: false, ping: false },
  text: { data: { text: { attr: 'text' } }, meta: false, ping: false },
  metadata: {},
  lighthouse: {
    insights: { lighthouse: true, technologies: false },
    meta: false,
    ping: false
  },
  technologies: { insights: { lighthouse: false, technologies: true } },
  extract: { data: AMAZON_PRODUCT_RULES, meta: false },
  sitemap: { data: SITEMAP_RULES, meta: false, prerender: false },
  function: {
    function: FN_SNIPPET,
    meta: false,
    ping: false
  },
  search: {},
  pdf: { pdf: true },
  brand: { brand: true, meta: false },
  video: { video: true },
  audio: { audio: true }
}

const DEMO_URLS = {
  screenshot: 'https://www.apple.com',
  animated: 'https://sauron-webgl.vercel.app/',
  preview: 'https://github.com/',
  embed: 'https://www.ted.com/talks/tim_berners_lee_the_next_web',
  markdown: 'https://react.dev/learn',
  html: 'https://news.ycombinator.com',
  text: 'https://en.wikipedia.org',
  metadata: 'https://www.linkedin.com/in/satyanadella/',
  lighthouse: 'https://simonwillison.net',
  technologies: 'https://vercel.com',
  extract: 'https://www.amazon.com/dp/0735211299',
  sitemap: 'https://nodejs.org/sitemap.xml',
  function: 'https://news.ycombinator.com',
  pdf: 'https://www.raycast.com',
  brand: 'https://stripe.com',
  video: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
  audio: 'https://open.spotify.com/track/1W2919zs8SBCLTrOB1ftQT'
}

const INITIAL_VERTICAL = 'markdown'

const SNAPSHOT_SKIP = ['lighthouse']

const SNAPSHOT_URLS = Object.fromEntries(
  Object.entries(DEMO_URLS).filter(
    ([vertical]) => !SNAPSHOT_SKIP.includes(vertical)
  )
)

const WEB_SEARCH_QUERY = 'technical seo checklist'

const MAPS_QUERY = 'restaurants madrid'

const SEARCH_RESULT_LIMIT = 5

const EXTRA_DEMOS = {
  search: {
    vertical: 'search',
    url: `https://www.google.com/search?q=${encodeURIComponent(
      WEB_SEARCH_QUERY
    )}`,
    search: { query: WEB_SEARCH_QUERY, limit: SEARCH_RESULT_LIMIT }
  },
  maps: {
    vertical: 'search',
    url: `https://www.google.com/maps/search/${encodeURIComponent(MAPS_QUERY)}`,
    search: { query: MAPS_QUERY, type: 'maps', limit: SEARCH_RESULT_LIMIT }
  },
  facebook: {
    vertical: 'metadata',
    url: 'https://www.facebook.com/reel/10155278547321729'
  },
  instagram: {
    vertical: 'metadata',
    url: 'https://www.instagram.com/p/DcOX3hWFiey/'
  },
  xarticle: {
    vertical: 'markdown',
    url: 'https://x.com/i/status/2010751592346030461'
  },
  lyrics: {
    vertical: 'markdown',
    url: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
    phrase: 'get lyrics'
  },
  tiktok: {
    vertical: 'metadata',
    url: 'https://www.tiktok.com/@scout2015/video/6718335390845095173'
  }
}

const SNAPSHOT_DEMOS = {
  ...Object.fromEntries(
    Object.entries(SNAPSHOT_URLS).map(([vertical, url]) => [
      vertical,
      { vertical, url }
    ])
  ),
  ...EXTRA_DEMOS
}

const heroDemoPath = key => `/data/hero-demo/${key}.json`

const shortUrl = url => url.replace(/^https?:\/\//, '').replace(/^www\./, '')

const demoKey = url => shortUrl(url).replace(/\/$/, '')

const demosFor = vertical =>
  Object.entries(SNAPSHOT_DEMOS).filter(
    ([, demo]) => demo.vertical === vertical
  )

const canonicalDemoUrl = (url, vertical) => {
  const match = demosFor(vertical).find(
    ([, demo]) => demoKey(demo.url) === demoKey(url)
  )
  return match ? match[1].url : url
}

const runsFunction = vertical => Boolean(REQUEST_OPTS[vertical]?.function)

const snapshotKeyFor = (vertical, url) => {
  const match = demosFor(vertical).find(([, demo]) => demo.url === url)
  return match ? match[0] : null
}

module.exports = {
  AMAZON_PRODUCT_RULES,
  SITEMAP_RULES,
  FN_SNIPPET,
  REQUEST_OPTS,
  DEMO_URLS,
  SNAPSHOT_URLS,
  SNAPSHOT_DEMOS,
  snapshotKeyFor,
  runsFunction,
  INITIAL_VERTICAL,
  heroDemoPath,
  shortUrl,
  demoKey,
  canonicalDemoUrl
}
