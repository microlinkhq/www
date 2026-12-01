import { readFileSync } from 'node:fs'
import { describe, expect, test } from 'vitest'

const read = path =>
  readFileSync(new URL(`../../../../src/${path}`, import.meta.url), 'utf8')

const page = read('pages/payment/update.js')
const hook = read('components/pages/payment/use-confirm-card-update.js')
const request = read('components/pages/payment/confirm-card-update.js')

describe('payment update page', () => {
  test('confirms the card as soon as Stripe redirects back', () => {
    expect(page).toMatch(
      /useConfirmCardUpdate\(\{\s*paymentState,\s*stripePromise,\s*clientSecret: query\.setup_intent_client_secret,\s*apiEndpoint,\s*apiKey,\s*customerId: query\.id\s*\}\)/
    )
    expect(hook).toMatch(
      /if \(paymentState === PAYMENT_STATE\.redirected\) \{\s*confirmCardUpdateOnce\(\{/
    )
  })

  test('sends only the customer and the setup intent', () => {
    expect(page).toMatch(/customerId: query\.id\s*\}\)/)
    expect(page).toContain('clientSecret: query.setup_intent_client_secret')
    expect(page).not.toMatch(/query\.setup_intent\b(?!_)/)
    expect(request).toContain(
      'body: JSON.stringify({ customerId, setupIntentId })'
    )
  })

  test('never looks up the visitor IP', () => {
    ;[page, hook, request].forEach(source => {
      expect(source).not.toContain('ipAddress')
      expect(source).not.toContain('geolocation.microlink.io')
    })
  })
})
