import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'

import {
  MAX_HISTORY_ITEMS,
  addHistoryEntry,
  dropExpiredEntries
} from '../../../../../../../src/components/pages/screenshot/tool/bulk-tool/history-entries'

const NOW = 1_800_000_000_000
const DAY_MS = 24 * 60 * 60 * 1000

describe('dropExpiredEntries', () => {
  beforeEach(() => {
    vi.spyOn(Date, 'now').mockReturnValue(NOW)
  })

  afterEach(() => vi.restoreAllMocks())

  test('drops entries that are a day old', () => {
    const fresh = { id: 'fresh', createdAt: NOW - DAY_MS + 1 }
    const old = { id: 'old', createdAt: NOW - DAY_MS }
    expect(dropExpiredEntries([fresh, old])).toEqual([fresh])
  })

  test('keeps the same list when nothing is old', () => {
    const history = [{ id: 'fresh', createdAt: NOW }]
    expect(dropExpiredEntries(history)).toBe(history)
  })

  test('replaces a broken history with an empty one', () => {
    expect(dropExpiredEntries({ broken: true })).toEqual([])
  })
})

describe('addHistoryEntry', () => {
  test('puts the new entry first and keeps the newest ones', () => {
    const full = Array.from({ length: MAX_HISTORY_ITEMS }, (_, id) => ({ id }))
    const history = addHistoryEntry(full, { id: 'new' })
    expect(history).toHaveLength(MAX_HISTORY_ITEMS)
    expect(history[0]).toEqual({ id: 'new' })
    expect(history.at(-1)).toEqual({ id: MAX_HISTORY_ITEMS - 2 })
  })

  test('replaces a broken history', () => {
    expect(addHistoryEntry({ broken: true }, { id: 'new' })).toEqual([
      { id: 'new' }
    ])
  })
})
