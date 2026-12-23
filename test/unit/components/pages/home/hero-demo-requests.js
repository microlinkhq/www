import { describe, expect, test } from 'vitest'

import heroDemoRequests from '../../../../../src/components/pages/home/hero-demo-requests'

const {
  DEMO_URLS,
  SNAPSHOT_URLS,
  INITIAL_VERTICAL,
  REQUEST_OPTS,
  FN_SNIPPET,
  heroDemoPath,
  shortUrl,
  canonicalDemoUrl
} = heroDemoRequests

describe('hero demo requests module', () => {
  test('covers every product except search', () => {
    const expected = Object.keys(REQUEST_OPTS)
      .filter(key => key !== 'search')
      .sort()
    expect(Object.keys(DEMO_URLS).sort()).toEqual(expected)
  })

  test('every demo URL is absolute https', () => {
    for (const url of Object.values(DEMO_URLS)) {
      expect(url).toMatch(/^https:\/\//)
    }
  })

  test('snapshots skip the demos that cannot be captured at build time', () => {
    expect(SNAPSHOT_URLS.lighthouse).toBeUndefined()
    expect(SNAPSHOT_URLS.search).toBeUndefined()
    expect(Object.keys(SNAPSHOT_URLS).sort()).toEqual(
      Object.keys(DEMO_URLS)
        .filter(key => key !== 'lighthouse')
        .sort()
    )
    expect(SNAPSHOT_URLS[INITIAL_VERTICAL]).toBe(DEMO_URLS[INITIAL_VERTICAL])
  })

  test('function opts embed the shared snippet', () => {
    expect(REQUEST_OPTS.function.function).toBe(FN_SNIPPET)
  })

  test('heroDemoPath maps a vertical to its static snapshot', () => {
    expect(heroDemoPath('screenshot')).toBe('/data/hero-demo/screenshot.json')
  })
})

describe('hero demo url canonicalization', () => {
  test('demo prompts canonicalize back to the exact snapshot URL', () => {
    for (const [vertical, url] of Object.entries(DEMO_URLS)) {
      expect(canonicalDemoUrl(`https://${shortUrl(url)}`, vertical)).toBe(url)
    }
  })

  test('the initial cycle prompt hits the snapshot gate', () => {
    expect(canonicalDemoUrl('https://apple.com', 'screenshot')).toBe(
      DEMO_URLS.screenshot
    )
  })

  test('user URLs that are not demos stay untouched', () => {
    expect(canonicalDemoUrl('https://stripe.com', 'screenshot')).toBe(
      'https://stripe.com'
    )
    expect(canonicalDemoUrl('https://www.apple.com/music', 'screenshot')).toBe(
      'https://www.apple.com/music'
    )
  })

  test('demoKey treats protocol, www and trailing slash as equivalent', () => {
    expect(heroDemoRequests.demoKey('https://www.apple.com/music/')).toBe(
      heroDemoRequests.demoKey('http://apple.com/music')
    )
    expect(heroDemoRequests.demoKey('https://stripe.com')).not.toBe(
      heroDemoRequests.demoKey('https://www.apple.com/music')
    )
  })
})

test('extra demos share a product with a default demo and keep their own snapshot', () => {
  const { SNAPSHOT_DEMOS, snapshotKeyFor } = heroDemoRequests
  expect(SNAPSHOT_DEMOS.instagram.vertical).toBe('metadata')
  expect(SNAPSHOT_DEMOS.xarticle.vertical).toBe('markdown')
  expect(snapshotKeyFor('metadata', DEMO_URLS.metadata)).toBe('metadata')
  expect(snapshotKeyFor('metadata', SNAPSHOT_DEMOS.instagram.url)).toBe(
    'instagram'
  )
  expect(snapshotKeyFor('markdown', SNAPSHOT_DEMOS.xarticle.url)).toBe(
    'xarticle'
  )
  expect(snapshotKeyFor('screenshot', SNAPSHOT_DEMOS.instagram.url)).toBe(null)
  expect(snapshotKeyFor('metadata', 'https://example.com')).toBe(null)
  expect(
    canonicalDemoUrl('https://instagram.com/p/DcOX3hWFiey', 'metadata')
  ).toBe(SNAPSHOT_DEMOS.instagram.url)
})
