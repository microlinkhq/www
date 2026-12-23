import { describe, expect, test } from 'vitest'

import {
  formatDuration,
  formatFileSize,
  formatHistoryUrl
} from '../../../../../../../src/components/pages/screenshot/tool/bulk-tool/format'

describe('formatHistoryUrl', () => {
  test('keeps the path and drops a bare slash', () => {
    expect(formatHistoryUrl('https://example.com/docs')).toBe(
      'example.com/docs'
    )
    expect(formatHistoryUrl('https://example.com/')).toBe('example.com')
  })

  test('returns a value that is not a url', () => {
    expect(formatHistoryUrl('not a url')).toBe('not a url')
  })
})

describe('formatFileSize', () => {
  test.each([undefined, null, 0])('has no size for %s', bytes => {
    expect(formatFileSize(bytes)).toBeNull()
  })

  test('uses kilobytes under a megabyte and megabytes from there', () => {
    expect(formatFileSize(1500)).toBe('2 KB')
    expect(formatFileSize(1_000_000)).toBe('1.00 MB')
  })
})

describe('formatDuration', () => {
  test('uses seconds, and minutes from a minute up', () => {
    expect(formatDuration(null)).toBeNull()
    expect(formatDuration(500)).toBe('0.500 seconds')
    expect(formatDuration(1500)).toBe('1.500 seconds')
    expect(formatDuration(90_000)).toBe('1m 30s')
  })

  test('can show milliseconds under a second', () => {
    const options = { hasMilliseconds: true }
    expect(formatDuration(499.6, options)).toBe('500 milliseconds')
    expect(formatDuration(1000, options)).toBe('1.000 seconds')
  })
})
