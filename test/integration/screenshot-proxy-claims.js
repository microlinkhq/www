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
  'src/pages/benchmarks/screenshot-api.js'
]

const AUTOMATIC_PROXY_CLAIMS = [
  /\bbuilt[\s-]?in (?:rotating )?prox(?:y|ies|ying)\b/i,
  /\brotating prox(?:y|ies)\b/i,
  /\brotates prox(?:y|ies) automatically\b/i,
  /\bprox(?:y|ies)\b[^.]{0,60}\bon by default\b/i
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

const automaticProxyClaim = source => {
  const prose = toProse(source)
  return AUTOMATIC_PROXY_CLAIMS.map(pattern => prose.match(pattern)).find(
    Boolean
  )?.[0]
}

const SCREENSHOT_SOURCES = execFileSync(
  'git',
  ['ls-files', '-z', '--', ...SCREENSHOT_PAGE_PATHS],
  { encoding: 'utf8' }
)
  .split('\0')
  .filter(Boolean)
  .map(file => ({ file, source: fs.readFileSync(file, 'utf8') }))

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

test('no screenshot page claims a proxy that turns on by itself', () => {
  const found = SCREENSHOT_SOURCES.flatMap(({ file, source }) => {
    const claim = automaticProxyClaim(source)
    return claim ? [`${file}: ${claim}`] : []
  })
  expect(found).toEqual([])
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
    'Screenshot blocked websites with a built-in proxy'
  ])('catches: %s', copy => {
    expect(automaticProxyClaim(copy)).toBeTruthy()
  })

  test.each([
    'A Microlink capture goes through a proxy only when you set proxy.location (181 countries) or proxy.url, on every API key, free included.',
    'Set proxy.location and the capture goes through a proxy in one of 181 countries.',
    'Cookie banners are blocked by default, and proxy.location is opt-in.',
    'ScreenshotOne routes IP location through datacenter proxies on Growth and Scale.'
  ])('allows: %s', copy => {
    expect(automaticProxyClaim(copy)).toBeUndefined()
  })
})
