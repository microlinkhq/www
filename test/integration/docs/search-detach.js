import { createRequire } from 'node:module'
import { afterEach, expect, test, vi } from 'vitest'

const require = createRequire(import.meta.url)
const createClient = require('microlink.io')
const { run } = require('microlink.io/cli')

const WEBHOOK = 'https://example.com/microlink'

afterEach(() => vi.unstubAllGlobals())

const cachedResults = () =>
  Response.json({ status: 'success', data: { results: [] } })

const queued = () =>
  Response.json(
    { status: 'pending' },
    { status: 202, headers: { 'retry-after': '0' } }
  )

const recordRequests = (...responses) => {
  const requests = []
  const fetch = async request => {
    requests.push(new URL(request.url))
    return (responses.shift() ?? cachedResults)()
  }
  return { requests, fetch }
}

const searchWith = async (options, ...responses) => {
  const { requests, fetch } = recordRequests(...responses)
  const page = await createClient({ apiKey: 'test' }).search('kubernetes', {
    ...options,
    fetch
  })
  return { page, requests }
}

const detachOf = requests =>
  requests.map(request => request.searchParams.get('detach'))

test('the SDK search sends no detach by default', async () => {
  const { requests } = await searchWith({})
  expect(detachOf(requests)).toEqual([null])
})

test('the SDK search waits for a detached search', async () => {
  const { page, requests } = await searchWith({ detach: true }, queued)
  expect(detachOf(requests)).toEqual(['true', 'true'])
  expect(page.results).toEqual([])
})

test('the next page of a detached search is detached', async () => {
  const { page, requests } = await searchWith({ detach: true })
  await page.next()
  expect(detachOf(requests)).toEqual(['true', 'true'])
})

test('the SDK search takes detach from the client', async () => {
  const { requests, fetch } = recordRequests()
  await createClient({ apiKey: 'test', detach: true }).search('kubernetes', {
    fetch
  })
  expect(detachOf(requests)).toEqual(['true'])
})

test('the SDK search returns undefined with a webhook', async () => {
  const { page, requests } = await searchWith(
    { detach: { webhook: WEBHOOK } },
    queued
  )
  expect(requests).toHaveLength(1)
  expect(requests[0].searchParams.get('detach.webhook')).toBe(WEBHOOK)
  expect(page).toBeUndefined()
})

test('the SDK search returns cached results with a webhook', async () => {
  const { page } = await searchWith({ detach: { webhook: WEBHOOK } })
  expect(page.results).toEqual([])
})

test('the command line search takes --detach', async () => {
  const { requests, fetch } = recordRequests()
  vi.stubGlobal('fetch', fetch)
  await run(['search', 'kubernetes', '--detach'], {
    stdout: { write: () => {} },
    stderr: { write: () => {} },
    env: {},
    exit: code => code,
    readApiKey: () => 'test'
  })
  expect(detachOf(requests)).toEqual(['true'])
})
