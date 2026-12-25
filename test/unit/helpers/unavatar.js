import { describe, expect, test } from 'vitest'

import { domainIconUrl } from '../../../src/helpers/unavatar'

const paramsOf = pageHostname =>
  new URL(domainIconUrl('apple.com', pageHostname)).searchParams

describe('domainIconUrl', () => {
  test('encodes the hostname', () => {
    expect(domainIconUrl('a b.test')).toContain('/domain/a%20b.test?')
  })

  test('asks for a missing icon to fail', () => {
    expect(paramsOf('microlink.io').get('fallback')).toBe('false')
  })

  test('sends the token only from the site it is allowed on', () => {
    expect(paramsOf('microlink.io').has('token')).toBe(true)
    expect(paramsOf('localhost').has('token')).toBe(false)
    expect(paramsOf('preview-microlink.vercel.app').has('token')).toBe(false)
  })
})
