import { describe, expect, test } from 'vitest'

import { needsApiKey, usesApiKey } from '../../../src/helpers/needs-api-key'

describe('needsApiKey', () => {
  test.each([
    { function: '() => 1' },
    { network: 'https://example.com/*' },
    { prompt: 'the price' },
    { cacheKey: 'a' },
    { headers: { cookie: 'a=1' } },
    { proxy: { location: 'fr' } },
    { filename: 'report' },
    { ttl: '7d' },
    { staleTtl: '1h' },
    { scripts: 'https://example.com/a.js' },
    { modules: ['a.mjs'] },
    { screenshot: { scripts: 'a' } },
    { screenshot: { animated: { modules: 'a' } } },
    { pdf: { scripts: 'a' } },
    { insights: { lighthouse: { modules: 'a' } } },
    { insights: { lighthouse: { extraHeaders: { a: 'b' } } } },
    { detach: { webhook: 'https://example.com' } },
    { data: { title: { evaluate: 'document.title' } } },
    { data: { title: [{ selector: 'h1' }, { evaluate: 'document.title' }] } },
    { data: { posts: { attr: { title: { evaluate: '1' } } } } }
  ])('%o needs one', options => {
    expect(needsApiKey(options)).toBe(true)
  })

  test.each([
    undefined,
    {},
    { screenshot: true, meta: false },
    { pdf: { format: 'A4' } },
    { insights: true },
    { detach: true },
    { ttl: '24h' },
    { ttl: '1d' },
    { staleTtl: false },
    { data: { title: { selector: 'h1', attr: 'text' } } },
    { data: { price: { selector: 'p', type: ['range', { min: 1 }] } } },
    { data: { evaluate: { selector: 'h1' } } },
    { apiKey: 'YOUR_API_TOKEN', screenshot: true }
  ])('%o runs without one', options => {
    expect(needsApiKey(options)).toBe(false)
  })
})

test('an example can ask for a key its request does not need', () => {
  expect(usesApiKey({ apiKey: 'YOUR_API_TOKEN', screenshot: true })).toBe(true)
  expect(usesApiKey({ screenshot: true })).toBe(false)
})
