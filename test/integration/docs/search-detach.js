import { createRequire } from 'node:module'
import { expect, test } from 'vitest'

const createClient = createRequire(import.meta.url)('microlink.io')

const searchWith = async (detach, response) => {
  let requested
  const page = await createClient({ apiKey: 'test' }).search('kubernetes', {
    detach,
    fetch: async request => {
      requested = new URL(request.url)
      return response()
    }
  })
  return { page, requested }
}

const cachedResults = () =>
  Response.json({ status: 'success', data: { results: [] } })

test('the SDK search sends detach and returns the page', async () => {
  const { page, requested } = await searchWith(true, cachedResults)
  expect(requested.searchParams.get('detach')).toBe('true')
  expect(page.results).toEqual([])
})

test('the SDK search returns undefined with a webhook', async () => {
  const webhook = 'https://example.com/microlink'
  const { page, requested } = await searchWith({ webhook }, () =>
    Response.json({ status: 'pending' }, { status: 202 })
  )
  expect(requested.searchParams.get('detach.webhook')).toBe(webhook)
  expect(page).toBeUndefined()
})

test('the SDK search returns cached results with a webhook', async () => {
  const webhook = 'https://example.com/microlink'
  const { page } = await searchWith({ webhook }, cachedResults)
  expect(page.results).toEqual([])
})
