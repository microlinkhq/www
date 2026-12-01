import { expect, test } from 'vitest'

import { emailUrl } from '../../../src/helpers/email-url'

test('paymentError asks for help with checkout', () => {
  const url = new URL(
    emailUrl.paymentError({ subject: 'Error during checkout' })
  )
  expect(url.protocol).toBe('mailto:')
  expect(decodeURIComponent(url.pathname)).toBe('hello@microlink.io')
  expect(url.searchParams.get('subject')).toBe('Error during checkout')
  expect(url.searchParams.get('body')).toBe(
    "Hello,\n\nSomething didn't work during checkout.\n\nCan you assist me?"
  )
})
