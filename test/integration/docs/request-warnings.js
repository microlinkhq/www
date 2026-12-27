import { createRequire } from 'node:module'
import { expect, test } from 'vitest'

const createClient = createRequire(import.meta.url)('microlink.io')

const WARNINGS = { 'data.stock.type': 'TypeError: no number' }

test('the SDK request returns the warnings of a function type', async () => {
  let requested
  const { data, warnings } = await createClient({ apiKey: 'test' }).request(
    'https://example.com',
    {
      data: { stock: { selector: 'h1', type: text => Number(text) } },
      meta: false,
      fetch: async request => {
        requested = new URL(request.url)
        return Response.json({
          status: 'success',
          data: { stock: null },
          warnings: WARNINGS
        })
      }
    }
  )
  expect(requested.searchParams.get('data.stock.type')).toBe(
    'text => Number(text)'
  )
  expect(data.stock).toBeNull()
  expect(warnings).toEqual(WARNINGS)
})
