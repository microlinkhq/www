import { describe, expect, test } from 'vitest'

import {
  createSkippedResult,
  getBatchTotals,
  getResponseDetails
} from '../../../../../../../src/components/pages/screenshot/tool/bulk-tool/batch-results'
import {
  MAX_HISTORY_ITEMS,
  addHistoryEntry
} from '../../../../../../../src/components/pages/screenshot/tool/bulk-tool/history-entries'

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

  test('keeps only the status and data of a response', () => {
    const { responseData } = getResponseDetails({
      status: 'success',
      data: { url: 'https://a.com' },
      response: { headers: new Headers() }
    })
    expect(JSON.parse(responseData)).toEqual({
      status: 'success',
      data: { url: 'https://a.com' }
    })
  })

  test('throws on a missing response, so the batch records a failure', () => {
    expect(() => getResponseDetails(null)).toThrow()
  })
})

describe('addHistoryEntry', () => {
  test('puts the new entry first and drops the oldest over the limit', () => {
    const history = Array.from({ length: MAX_HISTORY_ITEMS }, (_, id) => ({
      id
    }))
    const next = addHistoryEntry(history, { id: 'new' })

    expect(next).toHaveLength(MAX_HISTORY_ITEMS)
    expect(next[0]).toEqual({ id: 'new' })
    expect(next.at(-1)).toEqual({ id: MAX_HISTORY_ITEMS - 2 })
  })

  test('starts over when the stored history is not a list', () => {
    expect(addHistoryEntry({ broken: true }, { id: 'new' })).toEqual([
      { id: 'new' }
    ])
  })
})
