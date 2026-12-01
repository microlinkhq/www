import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'

import {
  CLERK_FRONTEND_API,
  forgetAccount
} from '../../../src/helpers/dashboard-account'
import { normalizeApiError } from '../../../src/helpers/api-error'
import {
  ACCOUNT_ERROR_CODE,
  SESSION_REQUEST_URL
} from '../../../src/helpers/session-request'
import {
  fetchSitemapUrls,
  getSitemapUrls,
  FREE_FUNCTION_CODE_LIMIT,
  sitemapCardCode,
  sitemapSdkSnippet
} from '../../../src/helpers/get-sitemap-urls'

test('function source stays under the free plan code limit', () => {
  expect(Buffer.byteLength(getSitemapUrls)).toBeLessThanOrEqual(
    FREE_FUNCTION_CODE_LIMIT
  )
})

test('does not reference page', () => {
  expect(getSitemapUrls).toMatch(/async \(\{ url \}\)/)
  expect(getSitemapUrls).not.toMatch(/\bpage\b/)
})

test('walks sitemaps with xml-urls and isolate fetch', () => {
  expect(getSitemapUrls).toMatch(/xml-urls/)
  expect(getSitemapUrls).toMatch(/fetcher:\s*fetch/)
  expect(getSitemapUrls).toMatch(/robots-parser/)
})

test('SDK snippet is JavaScript, not a query-string function', () => {
  const snippet = sitemapSdkSnippet('https://microlink.io')
  expect(snippet).toContain("import createClient from 'microlink.io'")
  expect(snippet).toContain('microlink.function')
  expect(snippet).not.toContain('curl')
  expect(snippet).not.toContain('function=async')
  expect(snippet).toContain('https://microlink.io')
  expect(snippet).not.toContain('site:')
})

test('card code is the function call without the SDK preamble', () => {
  const code = sitemapCardCode('https://microlink.io')
  expect(code).toContain('microlink.function')
  expect(code).toContain('xml-urls')
  expect(code).toContain('async ({ url })')
  expect(code).not.toContain('page.url()')
  expect(code).not.toContain('import createClient')
  expect(code).not.toContain('site:')
})

describe('fetchSitemapUrls', () => {
  const SITE_URL = 'https://microlink.io'
  const FREE_API_HOST = 'api.microlink.io'
  const PAGES = ['https://microlink.io/', 'https://microlink.io/pricing']
  const CLIENT = {
    response: {
      last_active_session_id: 'sess_1',
      sessions: [{ id: 'sess_1', user: { email_addresses: [] } }]
    }
  }

  let fetchMock

  const apiJson = (body, status = 200) =>
    new Response(JSON.stringify(body), {
      status,
      headers: { 'content-type': 'application/json' }
    })

  const functionResult = result =>
    apiJson({ status: 'success', data: { function: result } })

  const rateLimited = () =>
    apiJson({ status: 'fail', code: 'ERATE', message: 'limited' }, 429)

  const sentUrls = () =>
    fetchMock.mock.calls.map(([input]) => new URL(input?.url ?? input))

  const freeApiCalls = () =>
    sentUrls().filter(({ hostname }) => hostname === FREE_API_HOST)

  const signIn = answer => {
    vi.stubGlobal('document', { cookie: '__client_uat=1732000000' })
    fetchMock.mockImplementation(async input => {
      const url = String(input?.url ?? input)
      if (url === `${CLERK_FRONTEND_API}/client`) return apiJson(CLIENT)
      if (url.endsWith('/tokens')) return apiJson({ jwt: 'jwt' })
      if (url.startsWith(SESSION_REQUEST_URL)) return answer()
      return rateLimited()
    })
  }

  beforeEach(() => {
    forgetAccount()
    fetchMock = vi.fn()
    vi.stubGlobal('fetch', fetchMock)
  })

  afterEach(() => {
    forgetAccount()
    vi.unstubAllGlobals()
  })

  test('a signed-in visitor runs on their account, never keyless', async () => {
    signIn(() => functionResult({ isFulfilled: true, value: PAGES }))

    expect(await fetchSitemapUrls(SITE_URL)).toEqual(PAGES)

    const [sent] = sentUrls().filter(({ href }) =>
      href.startsWith(SESSION_REQUEST_URL)
    )
    expect(Object.fromEntries(sent.searchParams)).toEqual({
      url: SITE_URL,
      function: getSitemapUrls,
      meta: 'false'
    })
    expect(freeApiCalls()).toEqual([])
  })

  test('a spent account is not reported as the anonymous limit', async () => {
    signIn(rateLimited)

    const error = await fetchSitemapUrls(SITE_URL).catch(error => error)

    expect(normalizeApiError.fromMql(error)).toMatchObject({
      code: 'ERATE',
      keyed: true
    })
  })

  test('an unreachable session fails without a keyless run', async () => {
    signIn(() => {
      throw new TypeError('Failed to fetch')
    })

    const error = await fetchSitemapUrls(SITE_URL).catch(error => error)

    expect(error.code).toBe(ACCOUNT_ERROR_CODE)
    expect(freeApiCalls()).toEqual([])
  })

  test('a signed-out visitor runs keyless', async () => {
    fetchMock.mockResolvedValue(
      functionResult({ isFulfilled: true, value: PAGES })
    )

    expect(await fetchSitemapUrls(SITE_URL)).toEqual(PAGES)

    expect(sentUrls()).toHaveLength(1)
    expect(freeApiCalls()).toHaveLength(1)
  })

  test('a function that rejects surfaces its own error', async () => {
    signIn(() =>
      functionResult({
        isFulfilled: false,
        value: { name: 'TimeoutError', message: 'too slow' }
      })
    )

    await expect(fetchSitemapUrls(SITE_URL)).rejects.toMatchObject({
      name: 'TimeoutError',
      code: 'TimeoutError',
      message: 'too slow'
    })
  })
})
