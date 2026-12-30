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
  isPartial,
  isOnlyLinks,
  joinAnswers,
  mostComplete,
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
  ['https://shop.com', ''],
  ['https://shop.com/blog/*?utm_source=x#top', '/blog/*'],
  ['https://shop.com?ref=1', ''],
  ['https://shop.com?next=/blog', ''],
  ['/blog/*#latest', '/blog/*']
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

test.each([
  ['links', 'links', true],
  ['links', 'sitemap', false],
  ['sitemap', 'links', false],
  ['sitemap', 'sitemap', false],
  [undefined, 'links', false],
  ['links', undefined, false]
])('answers from %s, then %s, are only links: %s', (first, next, expected) => {
  const answer = source => ({ source, total: 1, pages: [], errors: [] })
  expect(isOnlyLinks(joinAnswers(answer(first), answer(next)))).toBe(expected)
})

describe('joined answers of a site that changes between calls', () => {
  const answer = (total, ...messages) => ({
    total,
    pages: [],
    cursor: null,
    errors: messages.map(message => ({ url: 'https://a.com/', message }))
  })

  test('keep the highest total', () => {
    expect(joinAnswers(answer(9), answer(7)).total).toBe(9)
  })

  test('keep only the last number of each count', () => {
    const files = 'Only 500 sitemaps are read per request. Not read:'
    const invalid = 'Some sitemap addresses are not valid. Not listed:'
    const { errors } = joinAnswers(
      answer(1, `${files} 1,120 or more`, `${invalid} 3`),
      answer(1, `${files} 1,240`, `${invalid} 3`)
    )
    expect(errors.map(({ message }) => message)).toEqual([
      `${files} 1,240`,
      `${invalid} 3`
    ])
  })
})

describe('a partial answer', () => {
  const answer = (total, ...codes) => ({
    total,
    errors: codes.map(code => ({ url: 'https://a.com/', code }))
  })
  const LATE = 'ETIMEOUT'

  test.each(['ETIMEOUT', 'EROBOTSTIMEOUT', 'ELINKSTIMEOUT', 'ECOUNTTIMEOUT'])(
    'is told by %s',
    code => {
      expect(isPartial(answer(1, 'ESTATUS', code))).toBe(true)
    }
  )

  test('is not told by a message, or by how many errors it has', () => {
    const failed = Array(100).fill({
      url: 'https://a.com/',
      code: 'ESTATUS',
      message: 'The sitemap was not read in time'
    })
    expect(isPartial({ total: 1, errors: failed })).toBe(false)
  })

  test('gives way to a whole one, even with a slightly lower total', () => {
    const first = answer(100, LATE)
    const whole = answer(98, 'ESTATUS')
    expect(mostComplete(first, whole)).toBe(whole)
    expect(mostComplete(first, answer(49))).toBe(first)
    expect(mostComplete(answer(10), whole, 300)).toBe(whole)
    expect(mostComplete(first, whole, 300)).toBe(first)
  })

  test('gives way to a partial one with more pages, or as many and fewer errors', () => {
    const first = answer(5, LATE, LATE)
    const whole = answer(5, LATE)
    const more = answer(6, LATE)
    const fewer = answer(3, LATE)
    expect(mostComplete(first, whole)).toBe(whole)
    expect(mostComplete(first, more)).toBe(more)
    expect(mostComplete(first, fewer)).toBe(first)
  })

  test('never gives way to a repeat that failed and lists less', () => {
    const first = answer(5, LATE)
    const blocked = answer(0, 'ESTATUS')
    expect(mostComplete(first, blocked)).toBe(first)
    expect(mostComplete(first, answer(0))).toBe(first)
    expect(mostComplete(first, answer(5, LATE))).toBe(first)
  })

  test('is one with under half of the highest total of its list', () => {
    expect(isPartial(answer(49), 100)).toBe(true)
    expect(isPartial(answer(50), 100)).toBe(false)
    expect(isPartial(answer(0))).toBe(false)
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
    [{ force: true }, { sitemap: 'true', force: 'true' }],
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
