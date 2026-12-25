import fs from 'node:fs'
import path from 'node:path'
import { describe, expect, test } from 'vitest'

const BASE_URL = (
  process.env.AGENT_ROUTES_URL || 'https://microlink.io'
).replace(/\/+$/, '')

const REQUEST_TIMEOUT = 15_000
const REQUEST_ABORT_TIMEOUT = REQUEST_TIMEOUT - 1_000

const ACCEPT_HTML = 'text/html,application/xhtml+xml;q=0.9,*/*;q=0.8'
const ACCEPT_MARKDOWN = 'text/markdown'
const ACCEPT_ANY = '*/*'

const CDN_MERGED_HEADERS = ['vary']

const MASTER_CONFIG_URL =
  'https://raw.githubusercontent.com/microlinkhq/www/master/vercel.json'

const servedConfig = async () => {
  if (process.env.AGENT_ROUTES_URL) {
    const file = path.join(process.cwd(), 'vercel.json')
    return JSON.parse(fs.readFileSync(file, 'utf8'))
  }
  const response = await fetch(MASTER_CONFIG_URL, {
    signal: AbortSignal.timeout(REQUEST_ABORT_TIMEOUT)
  })
  return response.json()
}

const securityHeaders = async () => {
  const { headers: headerRules } = await servedConfig()
  return headerRules
    .find(
      ({ source, headers }) =>
        source === '/(.*)' &&
        headers.some(({ key }) => key.toLowerCase() === 'x-frame-options')
    )
    .headers.map(({ key, value }) => [key.toLowerCase(), value])
    .filter(([name]) => !CDN_MERGED_HEADERS.includes(name))
}

const MISSING_PATHNAME = '/notexist-agent-routes-probe'

const request = async (pathname, accept, { follow = false } = {}) => {
  const response = await fetch(`${BASE_URL}${pathname}`, {
    headers: { accept },
    redirect: follow ? 'follow' : 'manual',
    signal: AbortSignal.timeout(REQUEST_ABORT_TIMEOUT)
  })
  return {
    status: response.status,
    type: response.headers.get('content-type') || '',
    vary: response.headers.get('vary') || '',
    location: response.headers.get('location') || '',
    headers: response.headers,
    body: await response.text()
  }
}

const SEARCH_ENDPOINT = 'https://microlink.io/.well-known/search?q={query}'

const EXPECTED_SEARCH_RESULTS = [
  ['full page screenshot', '/tools/website-screenshot/full-page'],
  [
    'how do I block cookie banners',
    '/use-cases/website-screenshot/block-cookie-banners-and-ads'
  ],
  ['pricing', '/pricing'],
  ['convert url to pdf', '/pdf'],
  ['rate limit 429', '/docs/api/basics/rate-limit'],
  ['webhook', '/docs/api/parameters/detach/webhook'],
  ['firecrawl alternative', '/alternative/firecrawl'],
  ['how to authenticate with an api key', '/docs/api/basics/authentication']
]

const TOP_RESULTS = 3

const search = query =>
  request(`/.well-known/search?q=${encodeURIComponent(query)}`, ACCEPT_ANY)

const topResults = body =>
  [...body.matchAll(/^## \[.*\]\((.+)\)$/gm)]
    .map(([, url]) => url)
    .slice(0, TOP_RESULTS)

const varyTokens = ({ vary }) =>
  vary.split(',').map(token => token.trim().toLowerCase())

const isHtmlDocument = ({ body }) => /^\s*<!doctype html/i.test(body)

describe(`agent routes on ${BASE_URL}`, () => {
  test(
    'home negotiates to markdown for curl -L -H "Accept: text/markdown"',
    async () => {
      const response = await request('/', ACCEPT_MARKDOWN, { follow: true })
      expect(response.status).toBe(200)
      expect(response.type).toMatch(/^text\/markdown/)
      expect(varyTokens(response)).toContain('accept')
      expect(response.body.trim().length).toBeGreaterThan(0)
      expect(isHtmlDocument(response)).toBe(false)
    },
    REQUEST_TIMEOUT
  )

  test(
    'home redirects markdown clients to /index.md',
    async () => {
      const response = await request('/', ACCEPT_MARKDOWN)
      expect([302, 307]).toContain(response.status)
      expect(response.location).toMatch(/\/index\.md$/)
    },
    REQUEST_TIMEOUT
  )

  test(
    'home serves HTML to browsers, varying by Accept',
    async () => {
      const response = await request('/', ACCEPT_HTML)
      expect(response.status).toBe(200)
      expect(response.type).toMatch(/^text\/html/)
      expect(varyTokens(response)).toContain('accept')
    },
    REQUEST_TIMEOUT
  )

  test(
    'page redirects markdown clients to its .md',
    async () => {
      const response = await request('/pricing', ACCEPT_MARKDOWN)
      expect([302, 307]).toContain(response.status)
      expect(response.location).toMatch(/\/pricing\.md$/)
    },
    REQUEST_TIMEOUT
  )

  test(
    'page .md is markdown, varying by Accept',
    async () => {
      const response = await request('/pricing.md', ACCEPT_ANY)
      expect(response.status).toBe(200)
      expect(response.type).toMatch(/^text\/markdown/)
      expect(varyTokens(response)).toContain('accept')
      expect(isHtmlDocument(response)).toBe(false)
    },
    REQUEST_TIMEOUT
  )

  test(
    'pages and their .md advertise the search endpoint',
    async () => {
      const [html, markdown] = await Promise.all([
        request('/pricing', ACCEPT_HTML),
        request('/pricing.md', ACCEPT_ANY)
      ])
      expect(html.body).toMatch(
        new RegExp(
          `<meta[^>]+name="agent:endpoint"[^>]+content="${RegExp.escape(
            SEARCH_ENDPOINT
          )}"`
        )
      )
      expect(markdown.body.startsWith('---\nagent:\n')).toBe(true)
      expect(markdown.body).toContain(`endpoint: "${SEARCH_ENDPOINT}"`)
    },
    REQUEST_TIMEOUT
  )

  test(
    'search answers with markdown results',
    async () => {
      const response = await search('screenshot')
      expect(response.status).toBe(200)
      expect(response.type).toMatch(/^text\/markdown/)
      expect(response.body.startsWith('# Search results\n')).toBe(true)
      expect(response.headers.get('access-control-allow-origin')).toBe('*')
      expect(response.headers.get('cross-origin-resource-policy')).toBe(
        'cross-origin'
      )
    },
    REQUEST_TIMEOUT
  )

  test(
    'search answers HEAD without a body',
    async () => {
      const response = await fetch(`${BASE_URL}/.well-known/search?q=pdf`, {
        method: 'HEAD',
        signal: AbortSignal.timeout(REQUEST_ABORT_TIMEOUT)
      })
      expect(response.status).toBe(200)
      expect(response.headers.get('content-type')).toMatch(/^text\/markdown/)
      expect(await response.text()).toBe('')
    },
    REQUEST_TIMEOUT
  )

  test(
    'search without a query is a 400, not an HTML page',
    async () => {
      const response = await request('/.well-known/search', ACCEPT_ANY)
      expect(response.status).toBe(400)
      expect(response.type).toMatch(/^text\/markdown/)
    },
    REQUEST_TIMEOUT
  )

  test.each(EXPECTED_SEARCH_RESULTS)(
    'search for "%s" finds %s in the first results',
    async (query, pathname) => {
      const { body } = await search(query)
      expect(topResults(body)).toContain(`https://microlink.io${pathname}.md`)
    },
    REQUEST_TIMEOUT
  )

  test(
    'site redirects still fire for */* clients',
    async () => {
      const response = await request('/docs', ACCEPT_ANY)
      expect(response.status).toBe(308)
      expect(response.location).toMatch(
        /\/docs\/api\/getting-started\/overview$/
      )
    },
    REQUEST_TIMEOUT
  )

  test(
    'missing .md is a 404 that does not pose as markdown',
    async () => {
      const response = await request(`${MISSING_PATHNAME}.md`, ACCEPT_ANY)
      expect(response.status).toBe(404)
      expect(response.type).not.toMatch(/^text\/markdown/)
    },
    REQUEST_TIMEOUT
  )

  test(
    'missing page is an HTML 404 for browsers',
    async () => {
      const response = await request(MISSING_PATHNAME, ACCEPT_HTML)
      expect(response.status).toBe(404)
      expect(response.type).toMatch(/^text\/html/)
    },
    REQUEST_TIMEOUT
  )

  test(
    'pages carry the security headers configured in vercel.json',
    async () => {
      const expected = await securityHeaders()
      const response = await request('/pricing', ACCEPT_HTML)
      expect(expected.length).toBeGreaterThan(0)
      for (const [name, value] of expected) {
        expect(response.headers.get(name), name).toBe(value)
      }
    },
    REQUEST_TIMEOUT * 2
  )
})
