import { describe, expect, test } from 'vitest'

import { toDate } from '../../../src/helpers/to-date'

describe.each([undefined, null, '', 0, 'not a date', new Date('nope')])(
  'a value that is no date: %s',
  value => {
    test('has no date', () => {
      expect(toDate(value)).toBeUndefined()
    })
  }
)

test('a date string becomes a date', () => {
  expect(toDate('2026-02-03T01:00:00+01:00').getTime()).toBe(
    Date.UTC(2026, 1, 3)
  )
})

test('a date is returned as it is', () => {
  const date = new Date('2026-02-03')
  expect(toDate(date)).toBe(date)
})
