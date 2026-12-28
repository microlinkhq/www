import { describe, expect, it } from 'vitest'

import {
  getErrorMeta,
  isRateLimited,
  normalizeApiError,
  upgradeErrorFor,
  toForcedError
} from '../../../src/helpers/api-error.js'

describe('getErrorMeta', () => {
  it('names HTML that is too large and offers no retry', () => {
    expect(getErrorMeta('EHTMLTOOLARGE')).toEqual({
      title: 'HTML too large',
      showRetry: false
    })
  })

  it('names HTML the browser could not render and offers a retry', () => {
    expect(getErrorMeta('EHTMLRENDER')).toEqual({
      title: 'HTML could not be rendered',
      showRetry: true
    })
  })

  it('names an unreachable account and offers a retry', () => {
    expect(getErrorMeta('EACCOUNT')).toEqual({
      title: 'Couldn\u2019t reach your account',
      showRetry: true
    })
  })
})

describe('isRateLimited', () => {
  it.each([429, 'ERATE'])('%s is a rate limit', value => {
    expect(isRateLimited(value)).toBe(true)
  })

  it.each([500, 'EFATAL', undefined])('%s is not', value => {
    expect(isRateLimited(value)).toBe(false)
  })
})

describe('toForcedError', () => {
  it('turns a state value into the error code the panel renders', () => {
    const error = toForcedError('EPROXYNEEDED')
    expect(error.code).toBe('EPROXYNEEDED')
    expect(getErrorMeta(error.code).title).toBe('Antibot detected')
  })

  it('accepts lowercase and padded values', () => {
    expect(toForcedError(' erate ').code).toBe('ERATE')
  })

  it('falls back to the generic panel for unknown codes', () => {
    expect(getErrorMeta(toForcedError('whatever').code).title).toBe(
      'Request failed'
    )
  })

  it('forces nothing without a state value', () => {
    expect(toForcedError(undefined)).toBeNull()
    expect(toForcedError('')).toBeNull()
    expect(toForcedError('   ')).toBeNull()
    expect(toForcedError(['ERATE'])).toBeNull()
  })
})

describe('upgradeErrorFor', () => {
  const failed = (url, code) => ({ url, success: false, error: { code } })

  it('prefers the rate limit, which blocks every remaining url', () => {
    expect(
      upgradeErrorFor([
        failed('https://a.com', 'EPROXYNEEDED'),
        failed('https://b.com', 'ERATE')
      ])
    ).toEqual({ code: 'ERATE' })
  })

  it('treats an HTTP 429 as the rate limit', () => {
    expect(upgradeErrorFor([failed('https://a.com', 429)])).toEqual({
      code: 'ERATE'
    })
  })

  it('returns the antibot code when a result was blocked', () => {
    expect(
      upgradeErrorFor([
        failed('https://a.com', 'ETIMEOUT'),
        failed('https://b.com', 'EPROXYNEEDED'),
        failed('https://c.com', 'EPROXYNEEDED')
      ])
    ).toEqual({ code: 'EPROXYNEEDED' })
  })

  it('stays quiet for errors an upgrade does not fix', () => {
    expect(upgradeErrorFor([failed('https://a.com', 'ETIMEOUT')])).toBeNull()
    expect(upgradeErrorFor([])).toBeNull()
  })

  it('leaves a keyed rate limit on the error, not the anonymous upgrade', () => {
    const keyed = (url, code) => ({
      ...failed(url, code),
      error: { code, keyed: true }
    })
    expect(
      upgradeErrorFor([
        keyed('https://a.com', 'ERATE'),
        failed('https://b.com', 'ERATE')
      ])
    ).toBeNull()
    expect(upgradeErrorFor([keyed('https://a.com', 429)])).toBeNull()
    expect(
      upgradeErrorFor([
        keyed('https://a.com', 'ERATE'),
        failed('https://b.com', 'EPROXYNEEDED')
      ])
    ).toEqual({ code: 'EPROXYNEEDED' })
  })

  it('copies the keyed flag from the request error', () => {
    expect(
      normalizeApiError.fromMql({ code: 'ERATE', keyed: true }, 'fallback')
    ).toEqual({ code: 'ERATE', message: 'fallback', keyed: true })
    expect(
      normalizeApiError.fromMql({ statusCode: 429, keyed: true }, 'fallback')
    ).toMatchObject({ code: 'ERATE', keyed: true })
    expect(normalizeApiError.fromMql({ code: 'ERATE' }, 'fallback')).toEqual({
      code: 'ERATE',
      message: 'fallback'
    })
  })
})

describe('a 429 for too many requests in flight', () => {
  const refused = normalizeApiError.fromMql(
    { statusCode: 429, code: 'ECONCURRENCY' },
    'fallback'
  )

  it('keeps its code, so it is not read as a spent quota', () => {
    expect(refused.code).toBe('ECONCURRENCY')
    expect(isRateLimited(refused.code)).toBe(false)
  })
})

describe('the reason of a failed request', () => {
  const GENERIC =
    'The request has been not processed. See the errors above to know why.'
  const REASON = 'The URL `https://nope.com/` did not respond.'
  const messagesFor = data => [
    normalizeApiError({ code: 'EUNREACHABLE', message: GENERIC, data }).message,
    normalizeApiError.fromMql({
      code: 'EUNREACHABLE',
      message: `EUNREACHABLE, ${GENERIC}`,
      description: GENERIC,
      data
    }).message
  ]

  it('comes from the field that failed', () => {
    expect(messagesFor({ url: REASON })).toEqual([REASON, REASON])
  })

  it('names every field that failed, each reason once', () => {
    const ttl = 'The `ttl` is not valid.'
    expect(messagesFor({ url: REASON, link: REASON, ttl })).toEqual([
      `${REASON} ${ttl}`,
      `${REASON} ${ttl}`
    ])
  })

  it('leaves no gap for a field with an empty reason', () => {
    expect(messagesFor({ link: '', url: REASON })).toEqual([REASON, REASON])
  })

  it.each([
    [undefined],
    [null],
    [{}],
    [{ url: '' }],
    [{ url: '   ' }],
    [{ function: {} }]
  ])('is the top-level message when data is %j', data => {
    expect(messagesFor(data)).toEqual([GENERIC, GENERIC])
  })
})
