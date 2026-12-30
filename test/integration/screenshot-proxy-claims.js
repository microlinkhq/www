import { execFileSync } from 'node:child_process'
import fs from 'node:fs'
import { describe, expect, test } from 'vitest'

import { ALTERNATIVE_GROUPS } from '../../src/helpers/alternatives.js'

const SCREENSHOT_ALTERNATIVES = [
  ...ALTERNATIVE_GROUPS.find(({ id }) => id === 'screenshots').alternatives.map(
    ({ slug }) => slug
  ),
  'cloudflare'
]

const SCREENSHOT_PAGE_PATHS = [
  ...SCREENSHOT_ALTERNATIVES.flatMap(slug => [
    `src/components/pages/${slug}/`,
    `src/pages/alternative/${slug}.js`
  ]),
  'src/components/pages/screenshot/',
  'src/components/pages/use-cases/website-screenshot/',
  'src/components/patterns/UseCaseStory/registry/website-screenshot.js',
  'src/pages/screenshot.js',
  'src/pages/screenshot/',
  'src/pages/use-cases/website-screenshot/',
  'src/pages/tools/website-screenshot/',
  'src/pages/benchmarks/screenshot-api.js',
  'src/content/docs/api/parameters/screenshot/',
  'src/content/docs/api/parameters/pdf/',
  'src/content/docs/guides/screenshot/',
  'src/content/docs/guides/pdf/'
]

const BOT_WALL_DOCS = ['screenshot', 'pdf'].flatMap(name => [
  `src/content/docs/api/parameters/${name}/index.md`,
  `src/content/docs/guides/${name}/troubleshooting.md`
])

const FORWARDED_SESSION_CLAIM =
  'only proxy that receives the cookies and tokens you forward'

const OWN_PROXY_URL =
  /\byour own (?:`proxy\.url`|<Link href='\/docs\/api\/parameters\/proxy\/url' children='proxy\.url' \/>)/i

const AUTOMATIC_PROXY_CLAIMS = [
  /\bbuilt[\s-]?in (?:rotating )?prox(?:y|ies|ying)\b/i,
  /\brotating prox(?:y|ies)\b/i,
  /\brotates prox(?:y|ies) automatically\b/i,
  /\bprox(?:y|ies)\b[^.]{0,60}\bon by default\b/i,
  /\b(?:screenshots?|captures?|pdfs?)\b[^.]{0,60}\bprox(?:y|ies|ied)\b[^.]{0,30}\bautomatically\b/i,
  /\b(?:screenshots?|captures?|pdfs?)\b[^.]{0,40}\bautomatically\b[^.]{0,40}\bprox(?:y|ies|ied)\b/i
]

const NO_HELP_WITH_BOT_WALLS = [
  /\b(?:screenshots?|captures?|pdfs?)\b[^.]{0,60}\bonly\b[^.]{0,30}\bwhen (?:you|the caller) (?:sets?|asks?)\b/i,
  /\bto use a proxy for screenshots and pdfs\b/i,
  /\bscreenshots(?: and pdfs)?[,:] set proxy\b/i,
  /\bdoes not go through a proxy on its own\b/i,
  /\bnot for screenshots or pdfs\b/i
]

const RENDERED_TEXT = [
  [/<\/?[A-Za-z][^>]*>/g, ''],
  [/\{' '\}/g, ' '],
  [/&#8209;|\\u2011|\u2011/g, '-'],
  [/&nbsp;|\\u00a0|\u00a0/g, ' '],
  [/\*\*/g, ''],
  [/\s+/g, ' ']
]

const toProse = source =>
  RENDERED_TEXT.reduce(
    (text, [pattern, replacement]) => text.replace(pattern, replacement),
    source
  )

const claimIn = patterns => source => {
  const prose = toProse(source)
  return patterns.map(pattern => prose.match(pattern)).find(Boolean)?.[0]
}

const automaticProxyClaim = claimIn(AUTOMATIC_PROXY_CLAIMS)

const deniesBotWallHelp = claimIn(NO_HELP_WITH_BOT_WALLS)

const readSources = paths =>
  execFileSync('git', ['ls-files', '-z', '--', ...paths], { encoding: 'utf8' })
    .split('\0')
    .filter(file => /\.(?:js|md)$/.test(file))
    .map(file => ({ file, source: fs.readFileSync(file, 'utf8') }))

const SCREENSHOT_SOURCES = readSources(SCREENSHOT_PAGE_PATHS)

const COPY_SOURCES = readSources(['src/', '.cursor/skills/'])

const PRIVATE_PAGE_DOCS = readSources([
  'src/content/docs/guides/*/private-pages*.md'
])

const filesClaiming = (sources, claimOf) =>
  sources.flatMap(({ file, source }) => {
    const claim = claimOf(source)
    return claim ? [`${file}: ${claim}`] : []
  })

test('the scan reaches every screenshot alternative page', () => {
  for (const slug of SCREENSHOT_ALTERNATIVES) {
    expect(
      SCREENSHOT_SOURCES.some(({ file }) =>
        file.startsWith(`src/components/pages/${slug}/`)
      ),
      slug
    ).toBe(true)
  }
})

test.each([
  'src/components/pages/proxy/shared.js',
  'src/content/docs/guides/common/proxy.md',
  '.cursor/skills/alternative-landing/references/microlink-features.md'
])('the bot wall scan reaches %s', path => {
  expect(COPY_SOURCES.map(({ file }) => file)).toContain(path)
})

test('no screenshot page claims a proxy that turns on by itself', () => {
  expect(filesClaiming(SCREENSHOT_SOURCES, automaticProxyClaim)).toEqual([])
})

test('no page says a screenshot or PDF gets no help with a bot wall', () => {
  expect(filesClaiming(COPY_SOURCES, deniesBotWallHelp)).toEqual([])
})

test.each(BOT_WALL_DOCS)('%s says what an API key does on a bot wall', path => {
  const prose = toProse(fs.readFileSync(path, 'utf8'))
  expect(prose).toMatch(
    /API key\]\([^)]+\), the free one included, Microlink reads a page behind a bot wall through its proxies/
  )
  expect(prose).toContain(
    'The images, styles and scripts of the page still load directly, and content that loads late can be missing.'
  )
  expect(prose).toContain(
    'Without an API key, or when the proxies cannot read the page either, the request returns [EPROXYNEEDED]'
  )
  expect(prose).toMatch(
    /To route the whole capture through a proxy, set \[proxy\.location\]\([^)]+\) or \[proxy\.url\]/
  )
})

test.each(BOT_WALL_DOCS)('the automatic proxy scan reaches %s', path => {
  expect(SCREENSHOT_SOURCES.map(({ file }) => file)).toContain(path)
})

test('the private page scan reaches the shared guide', () => {
  expect(PRIVATE_PAGE_DOCS.map(({ file }) => file)).toContain(
    'src/content/docs/guides/common/private-pages.md'
  )
})

test.each(PRIVATE_PAGE_DOCS)(
  '$file says which proxy keeps the forwarded session',
  ({ source }) => {
    const guidance = source
      .split('\n')
      .find(line => line.includes(FORWARDED_SESSION_CLAIM))
    expect(guidance).toMatch(OWN_PROXY_URL)
    expect(guidance).toContain(
      "Microlink's proxies, `proxy.location` included, read the page without them"
    )
  }
)

test.each([
  'src/components/pages/headers/shared.js',
  'src/components/pages/proxy/shared.js'
])('%s sends a forwarded session to your own proxy', path => {
  expect(toProse(fs.readFileSync(path, 'utf8'))).toContain(
    'To forward a session cookie, use your own proxy.url: Microlink proxies read the page without your cookies and tokens.'
  )
})

test.each([
  'src/content/docs/guides/common/private-pages.md',
  'src/content/docs/guides/common/troubleshooting.md',
  'src/content/docs/guides/insights/troubleshooting.md'
])('%s says what EPROXYNEEDED means with and without an API key', path => {
  expect(toProse(fs.readFileSync(path, 'utf8'))).toContain(
    'If the API returns `EPROXYNEEDED` without an API key, send one, the free one included: Microlink can then read the page through its proxies. With a key, it means that they could not get past the wall either.'
  )
})

test('the proxy guide lists EPROXYNEEDED with an API key too', () => {
  const source = fs.readFileSync(
    'src/content/docs/guides/common/proxy.md',
    'utf8'
  )
  expect(source).toContain(
    "With one: Microlink's proxies could not get past the block either"
  )
})

test.each(SCREENSHOT_ALTERNATIVES)(
  '%s compares the opt-in proxy, not a built-in one',
  slug => {
    const source = fs.readFileSync(
      `src/components/pages/${slug}/shared.js`,
      'utf8'
    )
    expect(source).toContain('feature: SCREENSHOT_PROXY_FEATURE')
  }
)

test('the retired built-in proxy use case redirects to the proxy.location one', () => {
  const { redirects } = JSON.parse(fs.readFileSync('vercel.json', 'utf8'))
  expect(
    redirects.find(
      ({ source }) => source === '/use-cases/website-screenshot/built-in-proxy'
    )
  ).toMatchObject({
    destination: '/use-cases/website-screenshot/proxy-geolocation'
  })
})

describe('the automatic proxy check', () => {
  test.each([
    'Microlink includes a built-in proxy layer plus detection for 30+ antibot providers.',
    "feature: 'Built\\u2011in rotating\\u00a0proxy',",
    '<b>built&#8209;in proxy layer</b>, on by default',
    'Microlink includes <b>built-in proxying</b> and detection.',
    'Microlink <b>rotates proxies automatically</b> and detects',
    'CDN\\u2011hosted, banners removed, proxy on by\\u00a0default.',
    'With an API key the [proxy](/docs/api/parameters/proxy) is on by default, the free key included.',
    'Screenshot blocked websites with a built-in proxy',
    'With an API key a blocked screenshot goes through a proxy automatically.',
    'Blocked captures are proxied automatically.',
    'PDFs go through our proxies automatically.',
    'A PDF is automatically routed through our proxies.',
    'A blocked screenshot automatically goes through a proxy.',
    'Captures are automatically proxied.'
  ])('catches: %s', copy => {
    expect(automaticProxyClaim(copy)).toBeTruthy()
  })

  test.each([
    'With any API key, free included, a capture blocked by a bot wall is retried from the page HTML Microlink fetches through its proxy tiers. Set proxy.location (181 countries) or proxy.url to route the whole capture through a proxy.',
    'Microlink reads a page behind a bot wall through its proxies and takes the screenshot from that page.',
    'Set proxy.location and the capture goes through a proxy in one of 181 countries.',
    'Cookie banners are blocked by default, and proxy.location is opt-in.',
    'ScreenshotOne routes IP location through datacenter proxies on Growth and Scale.'
  ])('allows: %s', copy => {
    expect(automaticProxyClaim(copy)).toBeUndefined()
  })
})

describe('the bot wall check', () => {
  test.each([
    'A Microlink capture goes through a proxy only when you set proxy.location (181 countries) or proxy.url.',
    'Screenshots and PDFs only use a proxy when you set one.',
    'To use a proxy for screenshots and PDFs, set proxy.location or proxy.url.',
    "'Screenshots and PDFs: set proxy.location or proxy.url'",
    "for screenshots, set{' '} <Link href='/docs'>proxy.location</Link>",
    "For screenshots and PDFs, set{' '} <Link href='/docs'>proxy</Link> to a country.",
    'Screenshots and PDFs use a proxy only when the caller sets one.',
    'A Microlink screenshot does not go through a proxy on its own either.',
    'On by default for HTML fetches (not for screenshots or PDFs).',
    'A PDF uses a proxy only when you ask.',
    'A screenshot goes through a proxy only when you set proxy.url.',
    'To use a proxy for screenshots and PDFs, pass proxy.location.'
  ])('catches: %s', copy => {
    expect(deniesBotWallHelp(copy)).toBeTruthy()
  })

  test.each([
    'A screenshot or PDF blocked by a bot wall is retried from that HTML.',
    'Set proxy.location or proxy.url to route the whole capture through a proxy.'
  ])('allows: %s', copy => {
    expect(deniesBotWallHelp(copy)).toBeUndefined()
  })
})
