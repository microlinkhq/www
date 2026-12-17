import React from 'react'
import { describe, expect, test, vi } from 'vitest'
import {
  BrandOutput,
  brandNameFor,
  hasBrand
} from '../../../../../src/components/pages/home/brand-output'
import { BrandSections } from '../../../../../src/components/pages/design-md/brand-sections'
import { renderMarkup, textOf } from '../../../../utils/render-markup'
import linear from '../../../../utils/fixtures/brand/linear.app.json'
import stripe from '../../../../utils/fixtures/brand/stripe.com.json'

const ICON = { url: 'https://x.com/icon.png' }

const render = (brand, url = 'https://stripe.com') =>
  renderMarkup(<BrandOutput brand={brand} url={url} maxHeight='504px' />)

vi.mock('yaml', () => {
  throw new Error('yaml must stay out of the home page bundle')
})

describe('home brand output', () => {
  test.each([
    ['an icon', { logo: { icon: ICON } }],
    ['a wordmark', { logo: { wordmark: ICON } }],
    ['a dark logo', { logo: { dark: ICON } }],
    ['a color', { colors: { primary: '#533AFD' } }],
    ['a palette', { colors: { palette: [{ hex: '#FFFFFF', usage: 1 }] } }],
    ['a font', { typography: { fonts: [{ family: 'Inter' }] } }],
    ['a type scale', { typography: { scale: { h1: { size: 48 } } } }],
    ['a button', { components: { button: { primary: { radius: 4 } } } }],
    ['a card', { components: { card: { radius: 6 } } }],
    ['a radius', { layout: { radius: { scale: [4] } } }]
  ])('a brand with only %s renders', (_, brand) => {
    expect(hasBrand(brand)).toBe(true)
    expect(textOf(render(brand)).trim()).not.toBe('')
  })

  test('a missing or empty brand falls back to the empty state', () => {
    expect(hasBrand(undefined)).toBe(false)
    expect(hasBrand(null)).toBe(false)
    expect(hasBrand({ colorScheme: 'light' })).toBe(false)
    expect(
      hasBrand({
        logo: { icon: null },
        colors: { primary: null, palette: [], variables: {} },
        typography: null,
        components: { button: null },
        layout: { radius: { scale: [], full: false }, shadows: [] }
      })
    ).toBe(false)
  })

  test('the hero draws the same sections as the DESIGN.md tool', () => {
    const tool = renderMarkup(
      <BrandSections brand={stripe} name='Stripe' onCopy={() => {}} />
    )
    expect(render(stripe)).toContain(tool)
    const text = textOf(tool)
    for (const title of [
      'Logo',
      'Colors',
      'Typography',
      'Components',
      'Radius'
    ]) {
      expect(text).toContain(title)
    }
  })

  test('a real brand shows its colors and font', () => {
    const text = textOf(render(stripe))
    expect(text).toContain(stripe.colors.primary)
    expect(text).toContain(stripe.typography.fonts[0].family)
  })

  test('a dark brand draws on its own background', () => {
    const { background, text } = linear.colors
    expect(render(linear, 'https://linear.app')).toContain(
      `background:${background};color:${text}`
    )
  })

  test('the brand name comes from the demo URL, and a bad URL names nothing', () => {
    expect(brandNameFor('https://www.stripe.com/pricing')).toBe('Stripe')
    expect(brandNameFor('not a url')).toBe('')
    expect(brandNameFor(undefined)).toBe('')
  })
})
