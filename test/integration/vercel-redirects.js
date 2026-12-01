import fs from 'node:fs'
import path from 'node:path'
import { describe, expect, test } from 'vitest'
import middleware, { config } from '../../middleware.js'

const { redirects } = JSON.parse(
  fs.readFileSync(path.join(process.cwd(), 'vercel.json'), 'utf8')
)

const redirectFrom = source => redirects.find(entry => entry.source === source)

describe('vercel redirects', () => {
  test('/business redirects to /enterprise with an explicit 301 or 302 and a lead ref', () => {
    const redirect = redirectFrom('/business')
    expect(redirect).toMatchObject({ destination: '/enterprise?ref=business' })
    expect([301, 302]).toContain(redirect.statusCode)
  })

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
