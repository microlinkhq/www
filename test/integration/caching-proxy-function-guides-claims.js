import { execFileSync } from 'node:child_process'
import fs from 'node:fs'
import { describe, expect, test } from 'vitest'

const read = file => fs.readFileSync(file, 'utf8')

const trackedFiles = (directory, extension) =>
  execFileSync('git', ['ls-files', '-z', '--', directory], {
    encoding: 'utf8'
  })
    .split('\0')
    .filter(file => file.endsWith(extension))
    .map(file => ({ file, source: read(file) }))

const DOCS = trackedFiles('src/content/docs', '.md')
const COMPONENTS = trackedFiles('src/components', '.js')

const findIn = (sources, pattern) =>
  sources.flatMap(({ file, source }) => {
    const match = source.match(pattern)
    return match ? [`${file}: ${match[0]}`] : []
  })

const findInDocs = pattern => findIn(DOCS, pattern)

const WRONG_CLAIMS = [
  [
    'src/components/pages/function/shared.js',
    /isFulfilled stays true even when your code throws/,
    'a throw sets isFulfilled to false'
  ],
  [
    'src/components/pages/function/shared.js',
    /name: 'proxy',\s*type: 'boolean/,
    'proxy: true is rejected with EINVALQUERY'
  ],
  [
    'src/components/pages/scraping/shared.js',
    /name: 'proxy',\s*type: 'boolean/,
    'proxy: true is rejected with EINVALQUERY'
  ],
  [
    'src/components/pages/ttl/shared.js',
    /\bHIT or MISS\b/,
    'x-cache-status also reports STALE and BYPASS'
  ],
  [
    'src/components/pages/ttl/shared.js',
    /once the ttl expires, the cached value is still served/,
    'an expired copy is gone, staleTtl only works inside the ttl'
  ],
  [
    'src/content/docs/guides/common/proxy.md',
    /x-cache-status\W+BYPASS/,
    'BYPASS needs force; a fresh request is MISS'
  ],
  [
    'src/content/docs/guides/common/caching.md',
    /staleTtl: 0/,
    'staleTtl: 0 never serves a stale copy'
  ],
  [
    'src/content/docs/api/parameters/staleTtl.md',
    /staleTtl: 0 \}|set `staleTtl=0` to always revalidate/,
    'staleTtl: 0 never serves a stale copy'
  ],
  [
    'src/content/docs/guides/what-is-microlink.md',
    /\| `staleTtl` <ProBadge \/> \|[^\n]*\| 0 \|/,
    'staleTtl defaults to false'
  ],
  [
    'src/content/docs/guides/what-is-microlink.md',
    /\| `force` <ProBadge \/>/,
    'force is not gated by any plan'
  ],
  [
    'src/content/docs/guides/what-is-microlink.md',
    /staleTtl: 0/,
    'staleTtl: 0 never serves a stale copy'
  ],
  [
    'src/content/docs/guides/what-is-microlink.md',
    /10,000\+ tokens/,
    'a small page such as Hacker News is about 8,000 tokens of HTML'
  ],
  [
    'src/content/docs/guides/what-is-microlink.md',
    /Microlink opens (?:it|the page)\*?\*? in a (?:\[)?headless browser/,
    'plain fetch mode skips the browser for media, PDFs and fetch-mode sites'
  ],
  [
    'src/content/docs/guides/what-is-microlink.md',
    /renders the page in a real browser first/,
    'plain fetch mode skips the browser for media, PDFs and fetch-mode sites'
  ],
  [
    'src/content/blog/microlink-mcp-the-web-llm-ready.md',
    /Every (?:Microlink MCP )?request (?:routes|runs) through/,
    'plain fetch mode skips the browser for media, PDFs and fetch-mode sites'
  ],
  [
    'src/components/pages/adblock/shared.js',
    /own resources — its HTML, CSS, images and scripts — are always loaded/,
    'first-party requests that match a filter are blocked'
  ],
  [
    'src/components/pages/adblock/shared.js',
    /Applies to every product/,
    'adblock only runs when a browser renders'
  ],
  [
    'src/pages/benchmarks/screenshot-api.js',
    /\(403s, CAPTCHAs\) out-of-the-box/,
    'keyless requests get no proxy; screenshots need proxy.location'
  ],
  [
    'src/content/docs/guides/insights/troubleshooting.md',
    /timeout: '20s'|simply raise `timeout`/,
    'the default timeout is already the plan maximum'
  ],
  [
    'src/content/docs/guides/common/troubleshooting.md',
    /timeout: '20s'|raise `timeout`/,
    'the default timeout is already the plan maximum'
  ],
  [
    'src/content/docs/guides/insights/lighthouse-reports.md',
    /dynamic, try `prerender: true` or add `waitForSelector`/,
    'prerender and waitForSelector do not reach the Lighthouse run'
  ],
  [
    'src/content/docs/guides/content-conversion/url-to-markdown.md',
    /\nPoint \[url\]\(\/docs\/api\/parameters\/url\) at a YouTube video URL/,
    'the transcript needs an API key'
  ],
  [
    'src/content/docs/guides/content-conversion/json-endpoint-to-json.md',
    /<Figcaption>The response is JSON, so a worker/,
    'the body gains a status field, and arrays become index-keyed objects'
  ],
  [
    'src/content/docs/guides/insights/troubleshooting.md',
    /requires? an? <ProBadge \/> plan/,
    'headers, ttl and staleTtl work with any API key'
  ],
  [
    'src/content/docs/guides/common/troubleshooting.md',
    /used without Pro plan/,
    'headers, filename, ttl and staleTtl work with any API key'
  ],
  [
    'src/content/docs/guides/insights/troubleshooting.md',
    /whether the request ran on the free or Pro plan/,
    'a free key reports pro'
  ],
  [
    'src/content/docs/guides/common/troubleshooting.md',
    /Whether the request ran on `free` or `pro`/,
    'a free key reports pro'
  ],
  [
    'src/content/docs/guides/screenshot/index.md',
    /microlink-cdn\.s3\.amazonaws\.com|"width": 1920/,
    'assets live on iad.microlink.io and the default capture is 2560x1600'
  ],
  [
    'src/content/docs/guides/pdf/index.md',
    /microlink-cdn\.s3\.amazonaws\.com/,
    'assets live on iad.microlink.io'
  ],
  [
    'src/content/docs/guides/embed/index.md',
    /is the same call as `\?url=…&iframe=true`\./,
    'embed() also sends meta=false and returns data.iframe'
  ],
  [
    'src/components/pages/api/faq-items.js',
    /whether it was a MISS or a HIT/,
    'x-cache-status also reports STALE and BYPASS'
  ],
  [
    'src/components/pages/use-cases/scraping/json-endpoints.js',
    /reads HIT when a response came from cache and MISS/,
    'a cached copy served while it refreshes reads STALE'
  ],
  [
    'src/components/pages/use-cases/search-api/price-comparison.js',
    /amount: price\.amount|symbol: price\.symbol|Every listing carries price\.amount/,
    'price is { raw } or absent when the listing price does not parse'
  ],
  [
    'src/content/docs/guides/embed/iframe.md',
    /const \{ html, scripts \} = await microlink\.embed\(url\)/,
    'embed() resolves null when no oEmbed is found'
  ]
]

const CACHE_STATUS_TABLES = [
  'src/content/docs/guides/common/caching.md',
  'src/content/docs/guides/common/troubleshooting.md',
  'src/content/docs/guides/insights/caching-and-performance.md',
  'src/content/docs/guides/insights/troubleshooting.md',
  'src/content/docs/guides/embed/caching-and-performance.md'
]

const SHOPPING_DOCS = [
  'src/content/docs/guides/search/shopping.md',
  'src/content/docs/guides/search/patterns.md',
  'src/content/docs/sdk/methods/search/shopping.md'
]

describe('removed claims stay removed', () => {
  test.each(WRONG_CLAIMS)('%s: %s (%s)', (file, pattern) => {
    expect(read(file)).not.toMatch(pattern)
  })
})

const STALE_TTL_ZERO =
  /staleTtl\W{0,4}(?:at |to |\[[^\]]*\]\([^)]*\) )?'?0\b(?!` does not)/

test('the staleTtl reference still warns that staleTtl=0 never serves stale', () => {
  expect(read('src/content/docs/api/parameters/staleTtl.md')).toMatch(
    /`staleTtl=0` does not do this/
  )
})

test('no doc or page recommends staleTtl: 0, which never serves a stale copy', () => {
  expect(findIn([...DOCS, ...COMPONENTS], STALE_TTL_ZERO)).toEqual([])
})

test('no doc shows BYPASS on a response that did not set force', () => {
  const bypassWithoutForce = DOCS.filter(
    ({ source }) =>
      /x-cache-status\s*:\s*BYPASS/.test(source) && !/\bforce\b/.test(source)
  ).map(({ file }) => file)
  expect(bypassWithoutForce).toEqual([])
})

test('no doc points assets at the retired S3 bucket', () => {
  expect(findInDocs(/microlink-cdn\.s3\.amazonaws\.com/)).toEqual([])
})

test('no caching guide says ttl or staleTtl needs a paid plan', () => {
  expect(
    findInDocs(/serve stale instantly[^<]*Requires a <ProBadge \/> plan/)
  ).toEqual([])
})

test.each(CACHE_STATUS_TABLES)('%s lists STALE as a cache status', file => {
  expect(read(file)).toMatch(/x-cache-status[^\n]*`STALE`/)
})

test.each(SHOPPING_DOCS)('%s never reads price.amount unguarded', file => {
  const source = read(file)
  expect(source).not.toMatch(/\| `price` \| `\{ symbol, amount \}` \|/)
  expect(source).not.toMatch(
    /(?:page\.)?results\.(?:filter|reduce|map)\([^\n]*\br\.price\.amount|\bresult\.price\.(?:amount|symbol)/
  )
})

const editorBlocks = source =>
  source.match(/<MultiCodeEditorInteractive[\s\S]*?\/>/g) ?? []

test('every proxy example in the proxy guide sends an API key', () => {
  const keyless = editorBlocks(read('src/content/docs/guides/common/proxy.md'))
    .filter(block => /\bproxy:/.test(block))
    .filter(block => !/apiKey:/.test(block))
  expect(keyless).toEqual([])
})

test('the overview states the real staleTtl default', () => {
  expect(read('src/content/docs/guides/what-is-microlink.md')).toMatch(
    /\| `staleTtl` <ProBadge \/> \|[^\n]*\| `false` \|/
  )
})

test('the screenshot guide shows the default 2560x1600 capture', () => {
  const source = read('src/content/docs/guides/screenshot/index.md')
  expect(source).toMatch(/"width": 2560,\s*"height": 1600,/)
})
