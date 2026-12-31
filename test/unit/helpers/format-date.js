import { expect, test, vi } from 'vitest'

import { formatDate, formatLastmod } from '../../../src/helpers/format-date'

test('a last change date reads in UTC so every visitor sees the same day', () => {
  expect(formatLastmod('2026-12-10T23:59:00.000Z')).toBe('Dec 10, 2026')
  expect(formatLastmod('2026-12-10')).toBe('Dec 10, 2026')
  expect(formatLastmod('not a date')).toBeNull()
  expect(formatLastmod(null)).toBeNull()
})

test('a post date reads as written for a visitor west of UTC', () => {
  vi.stubEnv('TZ', 'America/New_York')

  expect(formatDate('2026-01-05')).toBe('January 5, 2026')
  expect(formatDate(new Date('2026-01-05T00:30:00.000Z'))).toBe(
    'January 5, 2026'
  )

  vi.unstubAllEnvs()
})
