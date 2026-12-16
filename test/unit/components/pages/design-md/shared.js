import React from 'react'
import { expect, test } from 'vitest'

import { renderMarkup } from '../../../../utils/render-markup'
import {
  accentOf,
  Canvas,
  DARK_INK,
  inkOn,
  LIGHT_INK,
  Section
} from '../../../../../src/components/pages/design-md/shared'
import stripe from '../../../../utils/fixtures/brand/stripe.com.json'
import linear from '../../../../utils/fixtures/brand/linear.app.json'

test('uses the primary color when it shows on the white preview', () => {
  expect(accentOf(stripe)).toBe('#533AFD')
})

test('a light but saturated primary still shows as a filled mark', () => {
  expect(accentOf({ colors: { primary: '#14CECA', text: '#1F1F3A' } })).toBe(
    '#14CECA'
  )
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

test('ink on a color polished cannot parse is dark', () => {
  expect(inkOn('var(--brand)')).toBe(DARK_INK)
  expect(inkOn('#000000')).toBe(LIGHT_INK)
})

test('a section without a hint renders only its title', () => {
  const html = renderMarkup(<Section title='Colors' />)
  expect(html).toContain('Colors')
  expect(html).not.toContain('<span')
  expect(renderMarkup(<Section title='Colors' hint='3 roles' />)).toContain(
    '3 roles'
  )
})

test('the canvas paints the brand background and text', () => {
  const html = renderMarkup(
    <Canvas brand={{ colors: { background: '#0A0A0A', text: '#EDEDED' } }} />
  )
  expect(html).toContain('background:#0A0A0A')
  expect(html).toContain('color:#EDEDED')
  expect(renderMarkup(<Canvas brand={{}} />)).toContain('background:#FFFFFF')
})

test('a nearly transparent color reads as the white it shows over', () => {
  expect(inkOn('#00000008')).toBe(DARK_INK)
  expect(inkOn('#000000')).toBe(LIGHT_INK)
  expect(
    accentOf({ colors: { primary: '#00000008', accent: '#635BFF' } })
  ).toBe('#635BFF')
})
