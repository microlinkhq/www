import { expect, test } from 'vitest'

import {
  accentOf,
  DARK_INK
} from '../../../../../src/components/pages/design-md/shared'
import stripe from '../../../../utils/fixtures/brand/stripe.com.json'
import linear from '../../../../utils/fixtures/brand/linear.app.json'

test('uses the primary color when it shows on the white preview', () => {
  expect(accentOf(stripe)).toBe('#533AFD')
})

test('skips roles too pale to see on white', () => {
  expect(accentOf({ colors: { primary: '#E5E5E6', accent: '#0A84FF' } })).toBe(
    '#0A84FF'
  )
})

test('falls back to dark ink when every role is pale', () => {
  expect(accentOf(linear)).toBe(DARK_INK)
  expect(accentOf({})).toBe(DARK_INK)
})

test('ignores values polished cannot parse', () => {
  expect(
    accentOf({ colors: { primary: 'var(--brand)', text: '#171717' } })
  ).toBe('#171717')
})
