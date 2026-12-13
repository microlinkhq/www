'use strict'

const FN_SNIPPET = "({ page }) => page.$$eval('a', els => els.map(a => a.href))"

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
  function: {
    function: FN_SNIPPET,
    meta: false,
    ping: false
  },
  search: {},
  pdf: { pdf: true },
  logo: { palette: true },
  video: { video: true },
  audio: { audio: true }
}

const DEMO_URLS = {
  screenshot: 'https://www.apple.com',
  animated: 'https://sauron-webgl.vercel.app/',
  preview: 'https://github.com/',
  embed: 'https://www.ted.com/talks/tim_berners_lee_the_next_web',
  markdown: 'https://react.dev/learn',
  html: 'https://example.com',
  text: 'https://en.wikipedia.org',
  metadata: 'https://www.linkedin.com/in/satyanadella/',
  lighthouse: 'https://simonwillison.net',
  technologies: 'https://vercel.com',
  extract: 'https://www.amazon.com/dp/0735211299',
  function: 'https://example.com',
  pdf: 'https://www.raycast.com',
  logo: 'https://github.com',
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

const heroDemoPath = vertical => `/data/hero-demo/${vertical}.json`

const shortUrl = url => url.replace(/^https?:\/\//, '').replace(/^www\./, '')

const demoKey = url => shortUrl(url).replace(/\/$/, '')

const canonicalDemoUrl = (url, vertical) => {
  const demo = DEMO_URLS[vertical]
  return demo && demoKey(url) === demoKey(demo) ? demo : url
}

module.exports = {
  AMAZON_PRODUCT_RULES,
  FN_SNIPPET,
  REQUEST_OPTS,
  DEMO_URLS,
  SNAPSHOT_URLS,
  INITIAL_VERTICAL,
  heroDemoPath,
  shortUrl,
  demoKey,
  canonicalDemoUrl
}
