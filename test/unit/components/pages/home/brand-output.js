import { describe, expect, test } from 'vitest'
import {
  brandButtonsOf,
  brandColorsOf,
  buttonStyleOf,
  hasBrand,
  weightRangeOf
} from '../../../../../src/components/pages/home/brand-output'

describe('home brand output', () => {
  test('a brand with a logo or any color renders', () => {
    expect(hasBrand({ logo: { icon: { url: 'https://x.com/i.png' } } })).toBe(
      true
    )
    expect(hasBrand({ colors: { primary: '#533AFD' } })).toBe(true)
  })

  test('a missing or empty brand falls back to the empty state', () => {
    expect(hasBrand(undefined)).toBe(false)
    expect(hasBrand(null)).toBe(false)
    expect(hasBrand({ logo: { icon: null }, colors: { primary: null } })).toBe(
      false
    )
  })

  test('colors keep the API field names and order, and skip the missing ones', () => {
    expect(
      brandColorsOf({
        text: '#061B31',
        accent: null,
        primary: '#533AFD',
        palette: [{ hex: '#FFFFFF', usage: 1 }],
        background: '#FFFFFF'
      })
    ).toEqual([
      ['primary', '#533AFD'],
      ['background', '#FFFFFF'],
      ['text', '#061B31']
    ])
    expect(brandColorsOf(undefined)).toEqual([])
  })

  test('buttons come primary first and skip a variant the site lacks', () => {
    const primary = { background: '#533AFD' }
    expect(brandButtonsOf({ button: { secondary: null, primary } })).toEqual([
      ['primary', primary]
    ])
    expect(brandButtonsOf(undefined)).toEqual([])
  })

  test('a button is drawn with the site’s own color, radius, padding, size and font', () => {
    expect(
      buttonStyleOf(
        {
          background: '#533AFD',
          color: '#FFFFFF',
          radius: 4,
          padding: [15.5, 24, 16.5, 24],
          size: 16,
          weight: 400,
          border: null
        },
        '"sohne-var", sans-serif'
      )
    ).toEqual({
      background: '#533AFD',
      color: '#FFFFFF',
      border: 'none',
      borderRadius: '4px',
      padding: '15.5px 24px 16.5px 24px',
      fontSize: '16px',
      fontWeight: 400,
      fontFamily: '"sohne-var", sans-serif'
    })
    expect(buttonStyleOf({}, undefined)).toMatchObject({
      background: 'transparent',
      color: 'inherit',
      border: 'none',
      borderRadius: '0px',
      padding: undefined
    })
  })

  test('font weights read as a range, a single weight as itself', () => {
    expect(weightRangeOf([1, 1000])).toBe('1–1000')
    expect(weightRangeOf([400, 500, 700])).toBe('400–700')
    expect(weightRangeOf([400])).toBe('400')
    expect(weightRangeOf([])).toBe(null)
    expect(weightRangeOf(undefined)).toBe(null)
  })
})
