import { existsSync, readFileSync } from 'node:fs'
import { mkdtemp, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { describe, expect, test } from 'vitest'
import provider from '../../../scripts/fetch-data/providers/fetch-hero-demo.js'
import heroDemoRequests from '../../../src/components/pages/home/hero-demo-requests.js'
import microlink from '../../../src/helpers/microlink.js'
import apiLimits from '../../../scripts/fetch-data/api-limits.js'
import {
  ENTRY_CONCURRENCY,
  INDIA_PLAN
} from '../../../src/helpers/pro-plans.js'

const { DEMO_URLS, SNAPSHOT_DEMOS, REQUEST_OPTS } = heroDemoRequests
const { toEntry, dist, createFetchClient, snapshotKeys } = provider
const {
  MAX_RATE_LIMIT_RETRIES,
  MAX_RETRY_AFTER_SECONDS,
  MIN_PAID_CONCURRENCY,
  retryRateLimited
} = apiLimits

const SEARCH_KEYS = Object.keys(SNAPSHOT_DEMOS).filter(
  key => SNAPSHOT_DEMOS[key].search
)
const PAGE_KEYS = Object.keys(SNAPSHOT_DEMOS).filter(
  key => !SNAPSHOT_DEMOS[key].search
)
const NO_KEY_PAGE_KEYS = PAGE_KEYS.filter(
  key => !REQUEST_OPTS[SNAPSHOT_DEMOS[key].vertical].function
)

const place = n => ({
  title: `Place ${n}`,
  thumbnail: { url: `https://lh3.googleusercontent.com/p/${n}` }
})

const createClient = ({ failUrls = [], delayMs = 0 } = {}) => {
  let calls = 0
  let inFlight = 0
  let maxInFlight = 0
  const track = async (fail, value) => {
    calls++
    inFlight++
    maxInFlight = Math.max(maxInFlight, inFlight)
    await new Promise(resolve => setTimeout(resolve, delayMs))
    inFlight--
    if (fail) throw new Error('boom')
    return value
  }
  const search = (query, opts) =>
    track(failUrls.includes(query), {
      results: Array.from({ length: 8 }, (_, n) => place(n)),
      html: '<html>',
      markdown: '# results',
      received: { query, opts }
    })
  const request = async url => {
    calls++
    inFlight++
    maxInFlight = Math.max(maxInFlight, inFlight)
    await new Promise(resolve => setTimeout(resolve, delayMs))
    inFlight--
    if (failUrls.includes(url)) throw new Error('boom')
    return {
      status: 'success',
      data: { url: 'https://example.com' },
      response: {
        headers: new Headers({ 'server-timing': 'total;dur=42' })
      }
    }
  }
  return {
    request,
    search,
    calls: () => calls,
    maxInFlight: () => maxInFlight
  }
}

const DEMO_API_HEADERS = {
  'cache-control': 'public, max-age=60',
  'content-type': 'application/json',
  etag: '"abc"',
  'server-timing': 'total;dur=42',
  'x-cache-status': 'HIT',
  'x-cache-ttl': '86400000',
  'x-fetch-mode': 'prerender',
  'x-fetch-time': '3.1s',
  'x-request-id': 'iad:1',
  'x-response-time': '70ms'
}

const DEMO_PAGE_HEADERS = {
  'cache-control': 'no-cache',
  'content-type': 'text/html',
  etag: '"def"'
}

const OTHER_HEADERS = {
  'set-cookie': 'session=1',
  'report-to': '{}',
  nel: '{}',
  'x-build-only': '1'
}

const rawSnapshot = () => ({
  apiUrl: 'https://api.microlink.io/?url=https%3A%2F%2Fexample.com',
  body: {
    status: 'success',
    data: { url: 'https://example.com' },
    headers: { ...DEMO_PAGE_HEADERS, ...OTHER_HEADERS }
  },
  headers: { ...DEMO_API_HEADERS, ...OTHER_HEADERS }
})

const tmpDist = () => mkdtemp(path.join(tmpdir(), 'hero-demo-'))

describe('fetch-hero-demo provider', () => {
  test('writes snapshots into the gitignored static data directory', () => {
    expect(dist.endsWith('static/data/hero-demo')).toBe(true)
  })

  test('toEntry strips the response and keeps plain headers', async () => {
    const client = createClient()
    const entry = await toEntry('screenshot', client)
    expect(entry.apiUrl).toBe(
      createFetchClient('').apiUrl(
        DEMO_URLS.screenshot,
        REQUEST_OPTS.screenshot
      )
    )
    expect(entry.apiUrl.startsWith('https://api.microlink.io/')).toBe(true)
    expect(entry.body).toEqual({
      status: 'success',
      data: { url: 'https://example.com' }
    })
    expect(entry.body.response).toBeUndefined()
    expect(entry.headers).toEqual({ 'server-timing': 'total;dur=42' })
  })

  test('toEntry publishes only the headers the demos show', async () => {
    const { body, headers } = rawSnapshot()
    const client = {
      request: async () => ({
        ...body,
        response: { headers: new Headers(headers) }
      })
    }
    const entry = await toEntry('screenshot', client)
    expect(entry.headers).toEqual(DEMO_API_HEADERS)
    expect(entry.body.headers).toEqual(DEMO_PAGE_HEADERS)
    expect(entry.body.data).toEqual(body.data)
  })

  test('saved snapshots are trimmed without being fetched again', async () => {
    const dist = await tmpDist()
    const client = createClient()
    await provider({ apiKey: 'secret', client, dist })
    const file = path.join(dist, 'markdown.json')
    await writeFile(file, JSON.stringify(rawSnapshot()))
    const before = client.calls()
    await provider({ apiKey: 'secret', client, dist })
    expect(client.calls()).toBe(before)
    const saved = JSON.parse(readFileSync(file))
    expect(saved.headers).toEqual(DEMO_API_HEADERS)
    expect(saved.body.headers).toEqual(DEMO_PAGE_HEADERS)
  })

  test('creates a missing dist before reading saved snapshots', async () => {
    const dist = path.join(await tmpDist(), 'hero-demo')
    await provider({ apiKey: 'secret', client: createClient(), dist })
    expect(existsSync(path.join(dist, 'markdown.json'))).toBe(true)
  })

  test('files that are not snapshots are left alone', async () => {
    const dist = await tmpDist()
    const other = path.join(dist, 'notes.txt')
    await writeFile(other, 'keep')
    await provider({ apiKey: 'secret', client: createClient(), dist })
    expect(readFileSync(other, 'utf8')).toBe('keep')
  })

  test('a saved snapshot that cannot be read is fetched again', async () => {
    const dist = await tmpDist()
    const client = createClient()
    await provider({ apiKey: 'secret', client, dist })
    const file = path.join(dist, 'markdown.json')
    await writeFile(file, '{')
    await provider({ apiKey: 'secret', client, dist })
    expect(JSON.parse(readFileSync(file)).body.status).toBe('success')
  })

  test('fetches with the API key and still displays the keyless URL', async () => {
    const keyed = createFetchClient('secret')
    const url = DEMO_URLS.screenshot
    const opts = REQUEST_OPTS.screenshot
    expect(
      keyed.apiUrl(url, opts).startsWith('https://pro.microlink.io/')
    ).toBe(true)
    const entry = await toEntry('screenshot', createClient())
    expect(entry.apiUrl.startsWith('https://api.microlink.io/')).toBe(true)
    expect(entry.apiUrl).not.toContain('secret')
  })

  test('stores the apiUrl the hero recomputes in the browser', async () => {
    for (const key of PAGE_KEYS) {
      const { url, vertical } = SNAPSHOT_DEMOS[key]
      const entry = await toEntry(key, createClient())
      expect(entry.apiUrl).toBe(
        microlink.apiUrl(url, REQUEST_OPTS[vertical] || {})
      )
    }
  })

  test('keeps keyless builds under the free concurrency limit', async () => {
    const client = createClient({ delayMs: 5 })
    await provider({ apiKey: '', client, dist: await tmpDist() })
    expect(client.calls()).toBe(NO_KEY_PAGE_KEYS.length)
    expect(client.maxInFlight()).toBeLessThanOrEqual(2)
  })

  test('runs as many requests as the smallest paid plan allows with a key', async () => {
    const client = createClient({ delayMs: 5 })
    await provider({ apiKey: 'secret', client, dist: await tmpDist() })
    expect(client.calls()).toBe(Object.keys(SNAPSHOT_DEMOS).length)
    expect(client.maxInFlight()).toBe(MIN_PAID_CONCURRENCY)
    expect(MIN_PAID_CONCURRENCY).toBe(5)
    expect(MIN_PAID_CONCURRENCY).toBe(ENTRY_CONCURRENCY)
    expect(MIN_PAID_CONCURRENCY).toBe(INDIA_PLAN.concurrency)
  })

  const refusal = (headers = { 'retry-after': '0' }, statusCode = 429) =>
    Object.assign(new Error('refused'), { statusCode, headers })

  const refusing = (times, error = refusal()) => {
    const client = createClient()
    const { request } = client
    let refused = 0
    client.request = async url => {
      if (url === DEMO_URLS.pdf && refused < times) {
        refused++
        throw error
      }
      return request(url)
    }
    return { client, refused: () => refused }
  }

  test('retries a 429 that carries Retry-After, then succeeds', async () => {
    const dist = await tmpDist()
    const { client, refused } = refusing(2)
    await provider({ apiKey: 'secret', client, dist })
    expect(refused()).toBe(2)
    expect(existsSync(path.join(dist, 'pdf.json'))).toBe(true)
    expect(existsSync(path.join(dist, 'index.json'))).toBe(true)
  })

  test('fails the build when the 429 outlasts the retries', async () => {
    const dist = await tmpDist()
    const { client, refused } = refusing(Infinity)
    await expect(provider({ apiKey: 'secret', client, dist })).rejects.toThrow(
      'refused'
    )
    expect(refused()).toBe(MAX_RATE_LIMIT_RETRIES + 1)
    expect(existsSync(path.join(dist, 'index.json'))).toBe(false)
  })

  test('waits the seconds that Retry-After names, longer on each retry', async () => {
    const waits = []
    let calls = 0
    const answer = await retryRateLimited(
      async () => {
        if (calls++ < 2) throw refusal({ 'retry-after': '3' })
        return 'done'
      },
      { wait: async ms => waits.push(ms) }
    )
    expect(answer).toBe('done')
    expect(waits).toEqual([3000, 6000])
  })

  test.each([
    ['a 429 without Retry-After', refusal({})],
    ['a 429 without headers', refusal(null)],
    [
      'a Retry-After too long for a build',
      refusal({ 'retry-after': String(MAX_RETRY_AFTER_SECONDS + 1) })
    ],
    ['another status', refusal({ 'retry-after': '0' }, 503)]
  ])('does not retry %s', async (_, error) => {
    let calls = 0
    await expect(
      retryRateLimited(async () => {
        calls++
        throw error
      })
    ).rejects.toBe(error)
    expect(calls).toBe(1)
  })

  test('demo verticals never include search', () => {
    expect(DEMO_URLS.search).toBeUndefined()
    expect(REQUEST_OPTS.search).toEqual({})
  })

  test('writes every snapshot plus a manifest, then reuses them', async () => {
    const dist = await tmpDist()
    const client = createClient()
    await provider({ apiKey: 'secret', client, dist })
    const manifest = JSON.parse(readFileSync(path.join(dist, 'index.json')))
    expect(Object.keys(manifest).sort()).toEqual(
      Object.keys(SNAPSHOT_DEMOS).sort()
    )
    for (const key of Object.keys(SNAPSHOT_DEMOS)) {
      expect(existsSync(path.join(dist, `${key}.json`))).toBe(true)
    }
    const before = client.calls()
    await provider({ apiKey: 'secret', client, dist })
    expect(client.calls()).toBe(before)
  })

  test('a manifest that is missing a demo file is written again', async () => {
    const dist = await tmpDist()
    const client = createClient()
    await provider({ apiKey: 'secret', client, dist })
    await rm(path.join(dist, 'lyrics.json'))
    const before = client.calls()
    await provider({ apiKey: 'secret', client, dist })
    expect(client.calls()).toBeGreaterThan(before)
    expect(existsSync(path.join(dist, 'lyrics.json'))).toBe(true)
  })

  test('a snapshot saved for another URL is fetched again', async () => {
    const dist = await tmpDist()
    const client = createClient()
    await provider({ apiKey: 'secret', client, dist })
    const manifestPath = path.join(dist, 'index.json')
    const manifest = JSON.parse(readFileSync(manifestPath))
    const currentApiUrl = manifest.function
    manifest.function =
      'https://api.microlink.io/?url=https%3A%2F%2Fexample.com'
    await writeFile(manifestPath, JSON.stringify(manifest))
    const before = client.calls()
    await provider({ apiKey: 'secret', client, dist })
    expect(client.calls()).toBeGreaterThan(before)
    const refreshed = JSON.parse(readFileSync(manifestPath))
    expect(refreshed.function).toBe(currentApiUrl)
  })

  test('removes stale snapshots for verticals no longer covered', async () => {
    const dist = await tmpDist()
    await writeFile(path.join(dist, 'lighthouse.json'), '{}')
    await writeFile(path.join(dist, 'retired.json'), '{}')
    await provider({ apiKey: '', client: createClient(), dist })
    expect(existsSync(path.join(dist, 'lighthouse.json'))).toBe(false)
    expect(existsSync(path.join(dist, 'retired.json'))).toBe(false)
    expect(existsSync(path.join(dist, 'screenshot.json'))).toBe(true)
  })

  test('fails the build when any snapshot fetch fails', async () => {
    const dist = await tmpDist()
    const client = createClient({ failUrls: [DEMO_URLS.pdf] })
    await expect(provider({ apiKey: '', client, dist })).rejects.toThrow('boom')
    expect(existsSync(path.join(dist, 'index.json'))).toBe(false)
  })

  test('search demos save only the query, type and top places', async () => {
    expect(SEARCH_KEYS).toContain('maps')
    const { search } = SNAPSHOT_DEMOS.maps
    const entry = await toEntry('maps', createClient())
    expect(entry.body.data.query).toBe(search.query)
    expect(entry.body.data.type).toBe('maps')
    expect(entry.body.data.results).toHaveLength(search.limit)
    expect(entry.body.data.results[0]).toEqual(place(0))
    expect(entry.body.data.html).toBeUndefined()
    expect(entry.body.data.markdown).toBeUndefined()
    expect(entry.apiUrl).toBe(
      `https://pro.microlink.io/?url=${encodeURIComponent(
        SNAPSHOT_DEMOS.maps.url
      )}`
    )
    expect(entry.headers).toEqual({})
  })

  test('web search omits type, and maps sends it', async () => {
    const seen = []
    const client = createClient()
    const search = client.search
    client.search = (query, opts) => {
      seen.push(opts)
      return search(query, opts)
    }
    const web = await toEntry('search', client)
    const maps = await toEntry('maps', client)
    expect(Object.hasOwn(seen[0], 'type')).toBe(false)
    expect(seen[1]).toEqual({ type: 'maps' })
    expect(web.body.data).not.toHaveProperty('type')
    expect(maps.body.data.type).toBe('maps')
  })

  test('function demos need a key, so keyless builds skip them', () => {
    expect(PAGE_KEYS).toContain('function')
    expect(NO_KEY_PAGE_KEYS).not.toContain('function')
    expect(snapshotKeys('')).not.toContain('function')
    expect(snapshotKeys('secret')).toContain('function')
  })

  test('search demos need a key, so keyless builds skip them', async () => {
    expect(snapshotKeys('')).toEqual(NO_KEY_PAGE_KEYS)
    expect(snapshotKeys('secret')).toEqual(Object.keys(SNAPSHOT_DEMOS))
    const dist = await tmpDist()
    await provider({ apiKey: '', client: createClient(), dist })
    expect(existsSync(path.join(dist, 'maps.json'))).toBe(false)
  })
})
