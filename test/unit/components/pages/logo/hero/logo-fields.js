import { describe, expect, test } from 'vitest'

import {
  logoColorsOf,
  logoPaletteOf,
  logoSummaryOf
} from '../../../../../../src/components/pages/logo/hero/logo-fields'
import SAVED_LOGO from '../../../../../../src/components/pages/logo/hero/saved-logo.json'

describe('logoSummaryOf', () => {
  test('joins format, dimensions and size', () => {
    expect(logoSummaryOf(SAVED_LOGO.logo)).toBe('svg · 200×91 · 44.2 kB')
  })

  test('skips what the response leaves out', () => {
    expect(logoSummaryOf({ type: 'ico', width: 32 })).toBe('ico')
    expect(logoSummaryOf({ url: 'https://example.com/logo' })).toBe('')
  })
})

describe('logoColorsOf', () => {
  test('keeps the color pairs in render order', () => {
    expect(logoColorsOf(SAVED_LOGO.logo)).toEqual({
      background_color: '#FF5F08',
      color: '#FFFFFF',
      alternative_color: '#FFFFFF'
    })
    expect(Object.keys(logoColorsOf(SAVED_LOGO.logo))).toEqual([
      'background_color',
      'color',
      'alternative_color'
    ])
  })

  test('is empty without palette', () => {
    expect(logoColorsOf({ url: 'https://example.com/logo.png' })).toEqual({})
  })
})

describe('logoPaletteOf', () => {
  test('lists each color once, in dominance order', () => {
    expect(logoPaletteOf({ palette: ['#000', '#FFF', '#000', null] })).toEqual([
      { hex: '#000' },
      { hex: '#FFF' }
    ])
  })

  test('is empty without palette', () => {
    expect(logoPaletteOf({})).toEqual([])
  })
})
