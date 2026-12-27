import { describe, expect, test } from 'vitest'

import {
  needsApiKey,
  needsPaidPlan,
  usesApiKey
} from '../../../src/helpers/needs-api-key'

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
    { insights: { lighthouse: { emulatedUserAgent: 'bot' } } },
    { data: { title: { evaluate: 'document.title' } } },
    { data: { title: [{ selector: 'h1' }, { evaluate: 'document.title' }] } },
    { data: { posts: { attr: { title: { evaluate: '1' } } } } },
    { data: { photos: { type: ['image', { dedupe: true }] } } },
    { data: { a: { attr: { b: { type: ['image', { dedupe: true }] } } } } },
    { data: { photos: { type: ['image', { dedupe: 'true' }] } } },
    { data: { stock: { type: 'text => 1' } } },
    { data: { stock: { type: ['text => 1'] } } },
    { data: { stock: { type: 'async (text) => 1' } } },
    { data: { stock: { type: '(text) => 1' } } },
    { data: { stock: { type: 'async text => 1' } } },
    { data: { stock: { type: '  text => 1' } } },
    { data: { stock: { type: 'async function (text) { return 1 }' } } },
    { data: { stock: { type: 'function toStock (text) { return 1 }' } } },
    { data: { stock: { type: 'function (text) { return 1 }' } } },
    { data: { stock: { type: text => text } } },
    { data: { books: { attr: { stars: { type: 'text => 1' } } } } },
    { url: 'https://microlink.google/search?q=a' },
    { url: 'https://www.amazon.de/dp/B0' },
    { url: 'https://amazon.co.uk/dp/B0' },
    { url: 'https://smile.amazon.com.au/dp/B0' },
    { url: 'https://m.amazon.fr/dp/B0' }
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
    { ttl: 86400000 },
    { data: { title: { attr: [{ evaluate: '1' }] } } },
    { data: { title: { attr: null } } },
    { staleTtl: false },
    { data: { title: { selector: 'h1', attr: 'text' } } },
    { data: { price: { selector: 'p', type: ['range', { min: 1 }] } } },
    { data: { photos: { type: 'image' } } },
    { data: { total: { type: 'function' } } },
    { data: { total: { type: 'Number(text)' } } },
    { data: { photos: null } },
    { data: { photos: { type: ['image', { dedupe: false }] } } },
    { data: { photos: { type: ['url', { dedupe: true }] } } },
    { data: { evaluate: { selector: 'h1' } } },
    { apiKey: 'YOUR_API_TOKEN', screenshot: true },
    { url: 'https://www.amazon.com/dp/B0' },
    { url: 'https://amazon.de.example.com' },
    { url: 'https://notmicrolink.google' },
    { url: 'https://example.com/?u=microlink.google' },
    { url: 'amazon.de' },
    { headers: null },
    { proxy: false }
  ])('%o runs without one', options => {
    expect(needsApiKey(options)).toBe(false)
  })
})

test('an example can ask for a key its request does not need', () => {
  expect(usesApiKey({ apiKey: 'YOUR_API_TOKEN', screenshot: true })).toBe(true)
  expect(usesApiKey({ screenshot: true })).toBe(false)
  expect(usesApiKey({ network: 'https://example.com/*' })).toBe(true)
})

test.each([
  [{ prompt: 'the price' }, true],
  [{ prompt: 'the price', function: '() => 1' }, false],
  [{ network: 'https://example.com/*' }, false]
])('%o needs a paid plan: %s', (options, paid) => {
  expect(needsPaidPlan(options)).toBe(paid)
})
