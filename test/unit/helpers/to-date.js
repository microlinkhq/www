import { describe, expect, test } from 'vitest'

import { toDate, toIsoDate } from '../../../src/helpers/to-date'

describe.each([undefined, null, '', 0, 'not a date', new Date('nope')])(
  'a value that is no date: %s',
  value => {
    test('has neither a date nor an ISO string', () => {
      expect(toDate(value)).toBeUndefined()
      expect(toIsoDate(value)).toBeUndefined()
    })
  }
)

test('a date string becomes a date and its ISO string', () => {
  expect(toDate('2026-02-03').getTime()).toBe(Date.UTC(2026, 1, 3))
  expect(toIsoDate('2026-02-03T01:00:00+01:00')).toBe(
    '2026-02-03T00:00:00.000Z'
  )
})

test('a date is returned as it is', () => {
  const date = new Date('2026-02-03')
  expect(toDate(date)).toBe(date)
  expect(toIsoDate(date)).toBe('2026-02-03T00:00:00.000Z')
})
