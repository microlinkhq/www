import { describe, expect, test } from 'vitest'

import { toDate } from '../../../src/helpers/to-date'

describe('toDate', () => {
  test('parses a date string', () => {
    expect(toDate('2024-03-02T12:00:00Z').toISOString()).toBe(
      '2024-03-02T12:00:00.000Z'
    )
  })

  test('hands a Date back as is', () => {
    const date = new Date('2024-03-02')
    expect(toDate(date)).toBe(date)
  })

  test.each([undefined, null, '', 'soon', new Date('soon')])(
    '%s is not a date',
    value => {
      expect(toDate(value)).toBe(undefined)
    }
  )
})
