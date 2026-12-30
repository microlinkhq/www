import { expect, test } from 'vitest'

import { formatLastmod } from '../../../src/helpers/format-date'

test('a last change date reads in UTC so every visitor sees the same day', () => {
  expect(formatLastmod('2026-12-10T23:59:00.000Z')).toBe('Dec 10, 2026')
  expect(formatLastmod('2026-12-10')).toBe('Dec 10, 2026')
  expect(formatLastmod('not a date')).toBeNull()
  expect(formatLastmod(null)).toBeNull()
})
