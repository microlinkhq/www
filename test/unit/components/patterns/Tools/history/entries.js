import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'

import {
  addHistoryEntry,
  dropExpiredEntries,
  removeHistoryEntries
} from '../../../../../../src/components/patterns/Tools/history/entries'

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
    const history = addHistoryEntry([{ id: 'b' }, { id: 'a' }], { id: 'c' }, 2)
    expect(history).toEqual([{ id: 'c' }, { id: 'b' }])
  })
})

describe('removeHistoryEntries', () => {
  test('removes every listed id and keeps the order of the rest', () => {
    const history = [{ id: 'c' }, { id: 'b' }, { id: 'a' }]
    expect(removeHistoryEntries(history, ['b', 'missing'])).toEqual([
      { id: 'c' },
      { id: 'a' }
    ])
  })
})
