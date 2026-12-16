import { expect, test } from 'vitest'

import {
  componentTokensOf,
  motionTokensOf,
  roundedTokensOf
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
