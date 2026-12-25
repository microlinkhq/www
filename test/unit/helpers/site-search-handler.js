import { afterEach, describe, expect, test, vi } from 'vitest'

import { serializeSearchIndex } from '../../../src/helpers/site-search.js'
import { createSearchHandler } from '../../../src/helpers/site-search-handler.js'

const SERIALIZED = serializeSearchIndex([
  { pathname: '/pdf', title: 'PDF API', markdown: '# PDF API\n\nURL to PDF.\n' }
])

const get = (search, readIndex = () => SERIALIZED) =>
  createSearchHandler(readIndex)(
    new Request(`https://microlink.io/.well-known/search${search}`)
  )

afterEach(() => vi.restoreAllMocks())

describe('site search handler', () => {
  test('answers a query with cacheable markdown any origin can read', async () => {
    const response = get('?q=url%20to%20pdf')
    expect(response.status).toBe(200)
    expect(response.headers.get('content-type')).toBe(
      'text/markdown; charset=utf-8'
    )
    expect(response.headers.get('access-control-allow-origin')).toBe('*')
    expect(response.headers.get('cache-control')).toMatch(/^public/)
    const body = await response.text()
    expect(body).toMatch(/^# Search results\n/)
    expect(body).toContain('https://microlink.io/pdf.md')
  })

  test.each(['', '?q=', '?q=%20', `?q=${'a'.repeat(501)}`])(
    'refuses %s with a 400',
    async search => {
      const response = get(search)
      expect(response.status).toBe(400)
      expect(response.headers.get('cache-control')).toBe('no-store')
      expect(await response.text()).toContain('/.well-known/search?q={query}')
    }
  )

  test('answers 503 with retry-after when the index cannot be read, then recovers', () => {
    vi.spyOn(console, 'error').mockImplementation(() => {})
    const readIndex = vi
      .fn(() => SERIALIZED)
      .mockImplementationOnce(() => {
        throw new Error('ENOENT')
      })
    const handler = createSearchHandler(readIndex)
    const request = new Request('https://microlink.io/.well-known/search?q=pdf')

    const failed = handler(request)
    expect(failed.status).toBe(503)
    expect(Number(failed.headers.get('retry-after'))).toBeGreaterThan(0)
    expect(failed.headers.get('cache-control')).toBe('no-store')
    expect(handler(request).status).toBe(200)
  })
})
