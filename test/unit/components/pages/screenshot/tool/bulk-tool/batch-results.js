import { describe, expect, test } from 'vitest'

import {
  createSkippedResult,
  getBatchTotals
} from '../../../../../../../src/components/pages/screenshot/tool/bulk-tool/batch-results'

describe('batch results', () => {
  test('marks a skipped URL as rate limited, with no duration', () => {
    expect(createSkippedResult('https://a.com')).toEqual({
      url: 'https://a.com',
      success: false,
      duration: null,
      error: { code: 'ERATE', message: 'Skipped: daily limit reached' }
    })
  })

  test('adds up durations and sizes, counting missing ones as zero', () => {
    expect(
      getBatchTotals([
        { duration: 100, sizeBytes: 10 },
        { duration: 50 },
        createSkippedResult('https://a.com')
      ])
    ).toEqual({ totalMs: 150, totalBytes: 10 })
  })
})
