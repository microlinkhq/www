import fs from 'node:fs'
import path from 'node:path'
import { describe, expect, test } from 'vitest'
import middleware, { config } from '../../middleware.js'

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

const ERROR_CODES_PAGE = '/docs/api/basics/error-codes'

const documentedCodes = Array.from(
  fs
    .readFileSync('src/content/docs/api/basics/error-codes.md', 'utf8')
    .matchAll(/^## (E\w+)$/gm),
  ([, code]) => code.toLowerCase()
)

describe('vercel redirects', () => {
  test('every documented error code has its short link', () => {
    expect(documentedCodes).not.toHaveLength(0)
    const missing = documentedCodes.filter(
      code =>
        redirectFrom(`/${code}`)?.destination !== `${ERROR_CODES_PAGE}#${code}`
    )
    expect(missing).toEqual([])
  })

  test('the retired logo pages redirect to brand, markdown to markdown', () => {
    const logoRedirects = redirects.filter(({ source }) =>
      /^\/logo(\W|$)/.test(source)
    )

    expect(
      logoRedirects.map(({ source, destination, permanent }) => [
        source,
        destination,
        permanent
      ])
    ).toEqual([
      ['/logo', '/brand', true],
      ['/logo/', '/brand', true],
      ['/logo.md', '/brand.md', true],
      ['/logo.md/', '/brand.md', true],
      ['/logo/:path*.md', '/brand.md', true],
      ['/logo/:path*.md/', '/brand.md', true],
      ['/logo/:path*', '/brand', true],
      ['/logo/:path*/', '/brand', true]
    ])
  })

  test('/business redirects to /enterprise with an explicit 301 or 302 and a lead ref', () => {
    const redirect = redirectFrom('/business')
    expect(redirect).toMatchObject({ destination: '/enterprise?ref=business' })
    expect([301, 302]).toContain(redirect.statusCode)
  })

  test.each([
    ['/scrape', '/scraping'],
    ['/scrape.md', '/scraping.md'],
    ['/skills/resolve-issues', '/skills/autonomous'],
    ['/skills/resolve-issues.md', '/skills/autonomous.md']
  ])('%s redirects to %s for good', (source, destination) => {
    expect(redirectFrom(source)).toEqual({
      source,
      destination,
      permanent: true
    })
  })

  test('the scraping page has one address, and the old one leads to it for good', () => {
    expect(redirectFrom('/scraping')).toBeUndefined()
    expect(redirectFrom('/features/scraping')).toEqual({
      source: '/features/scraping',
      destination: '/scraping',
      permanent: true
    })
    expect(redirectFrom('/features/scraping.md')).toMatchObject({
      destination: '/scraping.md',
      permanent: true
    })
  })

  test.each(['/rss', '/rss/'])('%s sends readers to the blog feed', source => {
    expect(redirectFrom(source)).toEqual({
      source,
      destination: '/rss.xml',
      permanent: true
    })
  })

  test.each([
    ['/docs/sdk/getting-started/styling', '/link-preview'],
    ['/docs/sdk/getting-started/styling.md', '/link-preview.md']
  ])('%s redirects to %s', (source, destination) => {
    expect(redirectFrom(source)).toMatchObject({ destination })
  })

  test.each(['integrations', 'parameters'])(
    'retired SDK %s markdown links redirect to markdown before the HTML catch-all',
    section => {
      const markdown = redirectFrom(`/docs/sdk/${section}/:path*.md`)
      const html = redirectFrom(`/docs/sdk/${section}/:path*`)
      expect(markdown).toMatchObject({ destination: '/link-preview.md' })
      expect(html).toMatchObject({ destination: '/link-preview' })
      expect(redirects.indexOf(markdown)).toBeLessThan(redirects.indexOf(html))
    }
  )

  test('/payment/update sends old links to billing without the card secret', () => {
    const billingUrl = 'https://dashboard.microlink.io/billing'
    const sources = ['/payment/update', '/payment/update.md']
    expect(config.matcher).toEqual(sources)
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
