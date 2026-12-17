import React from 'react'
import { describe, expect, test, vi } from 'vitest'
import {
  BrandOutput,
  brandButtonsOf,
  brandColorsOf,
  brandLogosOf,
  buttonStyleOf,
  hasBrand,
  weightRangeOf
} from '../../../../../src/components/pages/home/brand-output'
import { renderMarkup, textOf } from '../../../../utils/render-markup'
import linear from '../../../../utils/fixtures/brand/linear.app.json'
import stripe from '../../../../utils/fixtures/brand/stripe.com.json'

const ICON = { url: 'https://x.com/icon.png' }
const WORDMARK = { url: 'https://x.com/wordmark.svg' }

const render = brand =>
  renderMarkup(<BrandOutput brand={brand} maxHeight='504px' />)

const sectionsOf = brand =>
  textOf(render(brand)).match(/\b(colors|typography|components)\b/g) ?? []

vi.mock('yaml', () => {
  throw new Error('yaml must stay out of the home page bundle')
})

describe('home brand output', () => {
  test.each([
    ['an icon', { logo: { icon: ICON } }],
    ['a wordmark', { logo: { wordmark: WORDMARK } }],
    ['a color', { colors: { primary: '#533AFD' } }],
    ['a palette', { colors: { palette: [{ hex: '#FFFFFF', usage: 1 }] } }],
    ['a font', { typography: { fonts: [{ family: 'Inter' }] } }],
    ['a type scale', { typography: { scale: { h1: { size: 48 } } } }],
    ['a button', { components: { button: { primary: { radius: 4 } } } }]
  ])('a brand with only %s renders', (_, brand) => {
    expect(hasBrand(brand)).toBe(true)
    expect(textOf(render(brand)).trim() || render(brand)).not.toBe('')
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

  test('logos come icon first and skip a variant without a URL', () => {
    expect(brandLogosOf({ wordmark: WORDMARK, icon: ICON })).toEqual([
      ['icon', ICON],
      ['wordmark', WORDMARK]
    ])
    expect(brandLogosOf({ icon: { url: null }, wordmark: null })).toEqual([])
    expect(brandLogosOf(null)).toEqual([])
  })

  test('only the groups the response has get a section', () => {
    expect(sectionsOf({ logo: { icon: ICON } })).toEqual([])
    expect(sectionsOf({ colors: { text: '#000000' } })).toEqual(['colors'])
    expect(
      sectionsOf({ colors: { palette: [{ hex: '#FFFFFF', usage: 1 }] } })
    ).toEqual(['colors'])
    expect(
      sectionsOf({ typography: { fonts: [{ family: 'Inter' }] } })
    ).toEqual(['typography'])
    expect(sectionsOf({ typography: { scale: { h1: { size: 48 } } } })).toEqual(
      ['typography']
    )
    expect(
      sectionsOf({ components: { button: { secondary: { radius: 4 } } } })
    ).toEqual(['components'])
    expect(
      sectionsOf({
        colors: null,
        typography: { fonts: [], scale: null },
        components: { button: null }
      })
    ).toEqual([])
  })

  test('a real brand shows its logo, colors, palette, font, type scale and buttons', () => {
    const brand = stripe
    const html = render(brand)
    expect(html).toContain('alt="Brand icon"')
    expect(html).toContain('alt="Brand wordmark"')
    expect(html).toContain(`background:${brand.colors.primary}`)
    expect(html).toContain(`flex-grow:${brand.colors.palette[0].usage}`)
    const text = textOf(html)
    expect(text).toContain(brand.colorScheme)
    expect(text).toContain(`primary ${brand.colors.primary}`)
    expect(text).toContain('sans · 1–1000')
    expect(text).toContain('h1 48px · h2 32px · h3 26px')
    expect(text).toContain('primary button')
    expect(text).toContain('secondary button')
  })

  test('a dark brand keeps its logo, label and buttons on its own background', () => {
    const brand = linear
    const html = render(brand)
    const { background, text } = brand.colors
    expect(html).toContain(`background:${background};color:#FFFFFF`)
    expect(html).toContain(`background:${background};color:${text}`)
  })

  test('a brand without a background keeps dark ink on white', () => {
    expect(render({ logo: { icon: ICON } })).toContain(
      'background:#FFFFFF;color:#000000'
    )
  })

  test('the scheme shows without a logo, and the strip is gone with neither', () => {
    expect(textOf(render({ colorScheme: 'dark' }))).toContain('dark')
    expect(render({ colors: { text: '#000000' } })).not.toContain(
      'background:#FFFFFF;color:#000000'
    )
  })

  test('font weights read as a range, a single weight as itself', () => {
    expect(weightRangeOf([1, 1000])).toBe('1–1000')
    expect(weightRangeOf([400, 500, 700])).toBe('400–700')
    expect(weightRangeOf([400])).toBe('400')
    expect(weightRangeOf([])).toBe(null)
    expect(weightRangeOf(undefined)).toBe(null)
  })
})
