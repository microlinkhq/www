import { createRequire } from 'node:module'
import { expect, test } from 'vitest'

const createClient = createRequire(import.meta.url)('microlink.io')

const WARNINGS = { 'data.stock.type': 'TypeError: no number' }

const requestStock = async answer => {
  let requested
  const response = await createClient({ apiKey: 'test' }).request(
    'https://example.com',
    {
      data: { stock: { selector: 'h1', type: text => Number(text) } },
      meta: false,
      fetch: async request => {
        requested = new URL(request.url)
        return Response.json({ status: 'success', ...answer })
      }
    }
  )
  return { ...response, requested }
}

test('the SDK request returns the warnings of a function type', async () => {
  const { data, warnings, requested } = await requestStock({
    data: { stock: null },
    warnings: WARNINGS
  })
  expect(requested.searchParams.get('data.stock.type')).toBe(
    'text => Number(text)'
  )
  expect(data.stock).toBeNull()
  expect(warnings).toEqual(WARNINGS)
})

test('the SDK request has no warnings when no function fails', async () => {
  const { data, warnings } = await requestStock({ data: { stock: 22 } })
  expect(data.stock).toBe(22)
  expect(warnings).toBeUndefined()
})
