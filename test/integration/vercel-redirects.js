import fs from 'node:fs'
import path from 'node:path'
import { afterEach, describe, expect, test, vi } from 'vitest'
import middleware, { config } from '../../middleware.js'
import { DESIGN_MD_PATH } from '../../src/helpers/design-md-card.js'

const { redirects } = JSON.parse(
  fs.readFileSync(path.join(process.cwd(), 'vercel.json'), 'utf8')
)

const redirectFrom = source => redirects.find(entry => entry.source === source)

const RECIPE_REDIRECTS = [
  '/recipes',
  '/recipes/',
  '/recipes.md',
  '/recipes.md/',
  '/recipes/:path*',
  '/recipes/:path*/'
]

describe('vercel redirects', () => {
  test('/business redirects to /enterprise with an explicit 301 or 302 and a lead ref', () => {
    const redirect = redirectFrom('/business')
    expect(redirect).toMatchObject({ destination: '/enterprise?ref=business' })
    expect([301, 302]).toContain(redirect.statusCode)
  })

  test('/payment/update sends old links to billing without the card secret', () => {
    const billingUrl = 'https://dashboard.microlink.io/billing'
    const sources = ['/payment/update', '/payment/update.md']
    expect(config.matcher).toEqual(expect.arrayContaining(sources))
    const query = [
      'id=cus_123',
      'token=seti_secret',
      'status=redirected',
      'setup_intent=seti_123',
      'setup_intent_client_secret=seti_123_secret',
      'redirect_status=succeeded'
    ].join('&')
    for (const source of sources) {
      expect(redirectFrom(source)).toBeUndefined()
      const response = middleware(
        new Request(`https://microlink.io${source}?${query}`)
      )
      expect(response.status).toBe(302)
      expect(response.headers.get('location')).toBe(billingUrl)
    }
    expect(
      middleware(new Request('https://microlink.io/pricing'))
    ).toBeUndefined()
  })

  test('/payment sends old checkout links to the dashboard', () => {
    ;['/payment', '/payment.md'].forEach(source => {
      expect(redirectFrom(source)).toEqual({
        source,
        destination: 'https://dashboard.microlink.io/',
        statusCode: 302
      })
    })
  })

  test('the payment pages are gone', () => {
    expect(fs.existsSync('src/pages/payment')).toBe(false)
  })

  test.each(RECIPE_REDIRECTS)(
    '%s sends old recipe links to the use cases for now',
    source => {
      expect(redirectFrom(source)).toEqual({
        source,
        destination: '/use-cases',
        statusCode: 302
      })
    }
  )

  test('old recipe links redirect before markdown negotiation', () => {
    const negotiation = redirects.findIndex(
      ({ destination }) => destination === '/$1.md'
    )
    expect(negotiation).toBeGreaterThan(-1)
    for (const source of RECIPE_REDIRECTS) {
      const index = redirects.indexOf(redirectFrom(source))
      expect(index, source).toBeGreaterThan(-1)
      expect(index, source).toBeLessThan(negotiation)
    }
  })

  test('the recipe pages are gone', () => {
    for (const file of [
      'src/pages/recipes.js',
      'src/templates/recipe.js',
      'src/components/pages/recipes',
      'scripts/fetch-data/providers/fetch-recipes.js'
    ]) {
      expect(fs.existsSync(file), file).toBe(false)
    }
    for (const file of ['gatsby-node.js', 'package.json']) {
      expect(fs.readFileSync(file, 'utf8'), file).not.toContain(
        '@microlink/recipes'
      )
    }
  })

  test('/tos and its markdown twin move permanently to /terms', () => {
    expect(redirectFrom('/tos')).toEqual({
      source: '/tos',
      destination: '/terms'
    })
    expect(redirectFrom('/tos.md')).toEqual({
      source: '/tos.md',
      destination: '/terms.md'
    })
  })
})

describe('design-md share card', () => {
  const STATIC_PAGE =
    '<head><meta property="og:image" content="https://microlink.io/images/og/tools-design-md.png" data-gatsby-head="true"/></head>'
  const TELEGRAM = 'TelegramBot (like TwitterBot)'
  const CHROME =
    'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36'

  afterEach(() => vi.unstubAllGlobals())

  const stubPage = (body, init = { status: 200 }) => {
    const fetch = vi.fn(
      async () =>
        new Response(body, {
          ...init,
          headers: {
            'content-type': 'text/html; charset=utf-8',
            'cache-control': 'public, max-age=0, must-revalidate',
            'content-encoding': 'br',
            'content-length': '57',
            'transfer-encoding': 'chunked',
            connection: 'keep-alive',
            etag: '"static-page"'
          }
        })
    )
    vi.stubGlobal('fetch', fetch)
    return fetch
  }

  const share = (query, { userAgent = TELEGRAM, ...init } = {}) =>
    middleware(
      new Request(`https://microlink.io/tools/design-md${query}`, {
        ...init,
        headers: { 'user-agent': userAgent, ...init.headers }
      })
    )

  test('only a crawler asking for a page with a site gets a new card', () => {
    const fetch = stubPage(STATIC_PAGE)
    expect(config.matcher).toContain(DESIGN_MD_PATH)
    for (const query of [
      '',
      '?url=',
      '?url=localhost',
      '?url=10.0.0.1',
      '?view=json'
    ]) {
      expect(share(query)).toBeUndefined()
    }
    expect(share('?url=penpot.app', { userAgent: CHROME })).toBeUndefined()
    expect(share('?url=penpot.app', { method: 'HEAD' })).toBeUndefined()
    expect(
      share('?url=penpot.app', { headers: { accept: 'text/markdown' } })
    ).toBeUndefined()
    for (const accept of [
      'application/json',
      'text/html;q=0, image/png',
      'Text/HTML;Q=0'
    ]) {
      expect(
        share('?url=penpot.app', { headers: { accept } }),
        accept
      ).toBeUndefined()
    }
    expect(fetch).not.toHaveBeenCalled()
  })

  test('a media type in any case still counts as HTML', async () => {
    stubPage(STATIC_PAGE)
    const response = await share('?url=penpot.app', {
      headers: { accept: 'Text/HTML, */*;Q=0.8' }
    })
    expect(response).toBeInstanceOf(Response)
  })

  test('a shared site gets the og card for that site', async () => {
    const fetch = stubPage(STATIC_PAGE)
    const response = await share('?url=https://www.penpot.app&view=json')
    const [pageUrl, init] = fetch.mock.calls[0]
    expect(pageUrl.href).toBe('https://microlink.io/tools/design-md')
    expect(init).toMatchObject({
      redirect: 'manual',
      headers: { accept: 'text/html' }
    })
    expect(init.signal).toBeInstanceOf(AbortSignal)
    expect(response.status).toBe(200)
    expect(response.headers.get('content-type')).toBe(
      'text/html; charset=utf-8'
    )
    expect(response.headers.get('cache-control')).toBe(
      'public, max-age=0, must-revalidate'
    )
    for (const name of [
      'content-encoding',
      'content-length',
      'transfer-encoding',
      'connection',
      'etag'
    ]) {
      expect(response.headers.get(name), name).toBeNull()
    }
    const card = (await response.text()).match(/og:image" content="([^"]+)"/)[1]
    expect(new URL(card).searchParams.get('url')).toBe(
      'https://microlink.io/tools/design-md?url=penpot.app'
    )
  })

  test('a page it cannot load lets the request through as usual', async () => {
    for (const status of [307, 401, 404, 500]) {
      stubPage('denied', { status })
      expect(await share('?url=penpot.app')).toBeUndefined()
    }
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => {
        throw new DOMException('timed out', 'TimeoutError')
      })
    )
    expect(await share('?url=penpot.app')).toBeUndefined()
  })
})

test('the middleware matcher is a literal list, as Vercel reads it statically', () => {
  const source = fs.readFileSync(
    path.join(process.cwd(), 'middleware.js'),
    'utf8'
  )
  const matcher = source.match(/matcher:\s*(\[[^\]]*\])/)[1]
  expect(matcher).not.toMatch(/\.\.\.|[A-Z_]{3,}/)
  expect(JSON.parse(matcher.replace(/'/g, '"'))).toEqual(config.matcher)
})
