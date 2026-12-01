import { describe, expect, test } from 'vitest'

import {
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
