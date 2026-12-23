import { describe, expect, test } from 'vitest'

import { extractDomain, hostnameOf } from '../../../src/helpers/extract-domain'

describe('hostname helpers', () => {
  test.each([
    ['https://www.stripe.com/pricing', 'stripe.com'],
    ['https://danielwang.dev/about', 'danielwang.dev'],
    ['https://docs.www.example.com', 'docs.www.example.com']
  ])('%s is labelled %s', (url, host) => {
    expect(hostnameOf(url)).toBe(host)
    expect(extractDomain(url)).toBe(host)
  })

  test('the strict form throws on a URL it cannot read', () => {
    expect(() => hostnameOf('stripe.com')).toThrow(TypeError)
  })

  test('the lenient form returns the input unless told otherwise', () => {
    expect(extractDomain('stripe.com')).toBe('stripe.com')
    expect(extractDomain(undefined)).toBe(undefined)
    expect(extractDomain('stripe.com', null)).toBe(null)
    expect(extractDomain(undefined, '')).toBe('')
  })
})
