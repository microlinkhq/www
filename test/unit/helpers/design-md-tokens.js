import { expect, test } from 'vitest'

import {
  brandNameOf,
  componentTokensOf,
  motionTokensOf,
  paletteOf,
  roundedTokensOf,
  shareOf,
  spacingTokensOf,
  typographyTokensOf
} from 'helpers/design-md-tokens'

test('a zero radius is not a step of the scale', () => {
  expect(roundedTokensOf({ scale: [0, 4, 8] })).toEqual({
    xs: '4px',
    sm: '8px'
  })
})

test('a link never carries a background color', () => {
  const { link } = componentTokensOf(
    { link: { color: '#0000FF', background: '#FFFFFF' } },
    {}
  )
  expect(link).toEqual({ textColor: '#0000FF' })
})

test('a state with no values writes no state token', () => {
  const tokens = componentTokensOf(
    { card: { background: '#FFFFFF', hover: {}, focus: { outline: null } } },
    {}
  )
  expect(Object.keys(tokens)).toEqual(['card'])
})

test('a duration with no easing of its own takes the first easing', () => {
  expect(
    motionTokensOf({ durations: [100, 200], easings: ['ease-out'] })
  ).toEqual({
    fast: { duration: '100ms', timingFunction: 'ease-out' },
    normal: { duration: '200ms', timingFunction: 'ease-out' }
  })
})

test('an empty padding is left out, a null border and shadow too', () => {
  expect(
    componentTokensOf(
      {
        card: { background: '#FFFFFF', padding: [], border: null, shadow: null }
      },
      {}
    )
  ).toEqual({ card: { backgroundColor: '#FFFFFF' } })
})

test('a component writes its radius, padding, size, weight and height in px', () => {
  expect(
    componentTokensOf(
      {
        button: {
          primary: { radius: 0, padding: [8, 16, 8, 16], size: 14, weight: 500 }
        },
        nav: { height: 64 }
      },
      {}
    )
  ).toEqual({
    'button-primary': {
      rounded: '0px',
      padding: '8px 16px 8px 16px',
      fontSize: '14px',
      fontWeight: 500
    },
    nav: { height: '64px' }
  })
})

test('spacing writes the base, the steps and the max width', () => {
  expect(
    spacingTokensOf({ maxWidth: 1200, spacing: { base: 4, scale: [16, 8, 8] } })
  ).toEqual({ base: '4px', xs: '8px', sm: '16px', 'max-width': '1200px' })
})

test('a component color matches a color token whatever its case', () => {
  expect(
    componentTokensOf(
      { card: { background: '#533afd', color: '#FFFFFF' } },
      { primary: '#533AFD' }
    )
  ).toEqual({
    card: { backgroundColor: '{colors.primary}', textColor: '#FFFFFF' }
  })
})

test('a palette entry needs both its hex and its share', () => {
  expect(
    paletteOf({
      palette: [
        { hex: '#111111', usage: 0.5 },
        { hex: null, usage: 0.3 },
        { hex: '#222222', usage: null },
        { hex: '#333333', usage: 0 }
      ]
    })
  ).toEqual([
    { hex: '#111111', usage: 0.5 },
    { hex: '#333333', usage: 0 }
  ])
})

test('a zero font size is not a type level', () => {
  expect(
    typographyTokensOf({
      body: { size: 0, lineHeight: 20, letterSpacing: 1 },
      h1: { size: 32, lineHeight: 40 }
    })
  ).toEqual({ 'headline-lg': { fontSize: '32px', lineHeight: 1.25 } })
})

test('a share rounds, and a sliver floors at <1%', () => {
  expect(shareOf(0.42)).toBe('42%')
  expect(shareOf(0.01)).toBe('1%')
  expect(shareOf(0.004)).toBe('<1%')
})

test('the brand name is the first label of the host', () => {
  expect(brandNameOf('https://www.stripe.com/pricing')).toBe('Stripe')
  expect(brandNameOf('https://linear.app')).toBe('Linear')
})

test('a hover or focus state keeps its shadow', () => {
  const tokens = componentTokensOf(
    { input: { background: '#FFFFFF', focus: { shadow: '0 0 0 2px blue' } } },
    {}
  )
  expect(tokens['input-focus']).toEqual({ shadow: '0 0 0 2px blue' })
})
