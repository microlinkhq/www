import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'

import { normalizeApiError } from '../../../src/helpers/api-error'
import {
  CLERK_FRONTEND_API,
  forgetAccount
} from '../../../src/helpers/dashboard-account'
import {
  ACCOUNT_ERROR_CODE,
  SESSION_REQUEST_URL
} from '../../../src/helpers/session-request'
import {
  fetchSitemap,
  joinAnswers,
  toPathPattern,
  toSiteUrl
} from '../../../src/helpers/sitemap'

const SITE_URL = 'https://microlink.io'
const FREE_API_HOST = 'api.microlink.io'
const ANSWER = {
  total: 2,
  pages: [
    { url: 'https://microlink.io/', lastmod: '2026-12-01' },
    { url: 'https://microlink.io/pricing', lastmod: null }
  ],
  cursor: null,
  errors: []
}

test.each([
  ['https://shop.com/shoes/runner?size=9#top', 'https://shop.com'],
  ['https://shop.com:8080', 'https://shop.com:8080'],
  ['https://shop.com/sitemap.xml', 'https://shop.com/sitemap.xml'],
  [
    'https://shop.com/a/pages.XML.gz?v=2',
    'https://shop.com/a/pages.XML.gz?v=2'
  ],
  ['https://shop.com/urls.txt', 'https://shop.com/urls.txt'],
  ['https://shop.com/xml', 'https://shop.com']
])('%s asks for %s', (pasted, asked) => {
  expect(toSiteUrl(pasted)).toBe(asked)
})

test.each([
  ['', ''],
  ['  ', ''],
  [' /blog/* ', '/blog/*'],
  ['blog/*', '/blog/*'],
  ['*', '/*'],
  ['https://shop.com/blog/*', '/blog/*'],
  ['https://shop.com', '']
])('the path %j is sent as %j', (typed, sent) => {
  expect(toPathPattern(typed)).toBe(sent)
})

test('joined answers keep every page, the last cursor and each error once', () => {
  const old = {
    url: 'https://a.com/old.xml',
    message: 'The sitemap answered 404'
  }
  const slow = { url: 'https://a.com/slow.xml', message: 'It was not read' }
  const page = name => ({ url: `https://a.com/${name}`, lastmod: null })
  expect(
    joinAnswers(
      { total: 3, pages: [page('a'), page('b')], cursor: 'x', errors: [old] },
      { total: 4, pages: [page('c')], cursor: null, errors: [old, slow] }
    )
  ).toEqual({
    total: 4,
    pages: [page('a'), page('b'), page('c')],
    cursor: null,
    errors: [old, slow]
  })
})

describe('fetchSitemap', () => {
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

  const listed = () =>
    apiJson({ status: 'success', data: { url: SITE_URL, sitemap: ANSWER } })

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
    fetchMock = vi.fn(async () => listed())
    vi.stubGlobal('fetch', fetchMock)
  })

  afterEach(() => {
    forgetAccount()
    vi.unstubAllGlobals()
  })

  test.each([
    [{}, { sitemap: 'true' }],
    [{ include: '', subdomains: false }, { sitemap: 'true' }],
    [{ include: '/blog/*' }, { 'sitemap.include': '/blog/*' }],
    [
      { include: '/blog/*', subdomains: true, cursor: 'abc' },
      {
        'sitemap.include': '/blog/*',
        'sitemap.subdomains': 'true',
        'sitemap.cursor': 'abc'
      }
    ]
  ])('a signed-out visitor sends %j keyless as %j', async (options, sent) => {
    expect(await fetchSitemap(SITE_URL, options)).toEqual(ANSWER)
    expect(sentUrls()).toHaveLength(1)
    const [request] = freeApiCalls()
    expect(Object.fromEntries(request.searchParams)).toEqual({
      url: SITE_URL,
      ...sent
    })
  })

  test('a signed-in visitor runs on their account, never keyless', async () => {
    signIn(listed)
    expect(await fetchSitemap(SITE_URL, {})).toEqual(ANSWER)
    const [sent] = sentUrls().filter(({ href }) =>
      href.startsWith(SESSION_REQUEST_URL)
    )
    expect(Object.fromEntries(sent.searchParams)).toEqual({
      url: SITE_URL,
      sitemap: 'true'
    })
    expect(freeApiCalls()).toEqual([])
  })

  test('a spent account is not reported as the anonymous limit', async () => {
    signIn(rateLimited)
    const error = await fetchSitemap(SITE_URL, {}).catch(error => error)
    expect(normalizeApiError.fromMql(error)).toMatchObject({
      code: 'ERATE',
      keyed: true
    })
  })

  test('an unreachable session fails without a keyless run', async () => {
    signIn(() => {
      throw new TypeError('Failed to fetch')
    })
    const error = await fetchSitemap(SITE_URL, {}).catch(error => error)
    expect(error.code).toBe(ACCOUNT_ERROR_CODE)
    expect(freeApiCalls()).toEqual([])
  })
})
