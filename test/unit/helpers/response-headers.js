import { describe, expect, test } from 'vitest'

import {
  headerRows,
  responseHeaders
} from '../../../src/helpers/response-headers'

describe('responseHeaders', () => {
  test('keeps every header of a fetch response, lowercased', () => {
    const headers = new Headers({
      'Content-Type': 'application/json',
      'X-Cache-Status': 'HIT',
      'Server-Timing': 'total;dur=12'
    })
    expect(responseHeaders(headers)).toEqual({
      'content-type': 'application/json',
      'x-cache-status': 'HIT',
      'server-timing': 'total;dur=12'
    })
  })

  test('accepts a plain object and stringifies its values', () => {
    expect(responseHeaders({ 'Content-Length': 1056 })).toEqual({
      'content-length': '1056'
    })
  })

  test('has nothing to show without headers', () => {
    expect(responseHeaders(undefined)).toBeNull()
    expect(responseHeaders(new Headers())).toBeNull()
    expect(responseHeaders({})).toBeNull()
  })
})

describe('headerRows', () => {
  test('lists headers alphabetically as key and value rows', () => {
    expect(headerRows({ 'x-region': 'iad', 'cf-ray': 'abc' })).toEqual([
      { k: 'cf-ray', v: 'abc' },
      { k: 'x-region', v: 'iad' }
    ])
  })

  test('is empty without headers', () => {
    expect(headerRows(null)).toEqual([])
  })
})
