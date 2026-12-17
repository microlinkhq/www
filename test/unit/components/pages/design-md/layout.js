import React from 'react'
import { expect, test } from 'vitest'

import { textOf } from '../../../../utils/render-markup'
import { renderStyles } from '../../../../utils/render-styles'
import { Layout } from '../../../../../src/components/pages/design-md/layout'
import stripe from '../../../../utils/fixtures/brand/stripe.com.json'

test('the motion dot only moves when the visitor allows motion', () => {
  const { css } = renderStyles(<Layout brand={stripe} />)
  const movement = css.indexOf('translateX(')
  expect(movement).toBeGreaterThan(-1)
  const guard = css.lastIndexOf('@media', movement)
  expect(css.slice(guard, movement)).toMatch(
    /^@media \(prefers-reduced-motion: ?no-preference\)\{[^}]*$/
  )
})

test('a pill radius copies the 9999px the token holds', () => {
  const { html } = renderStyles(<Layout brand={stripe} />)
  expect(html).toMatch(/aria-label="Copy radius full"[^>]*border-radius:9999px/)
})

test('the spacing bars leave out the base and the max width', () => {
  const text = textOf(
    renderStyles(
      <Layout
        brand={{
          layout: { maxWidth: 1200, spacing: { base: 8, scale: [8, 16] } }
        }}
      />
    ).html
  )
  expect(text).toContain('Spacing base 8px xs 8 sm 16')
  expect(text).not.toContain('max-width')
  expect(text).not.toMatch(/base 8 /)
})

test('a duration with no easing of its own takes the first, or ease', () => {
  const textFor = easings =>
    textOf(
      renderStyles(
        <Layout
          brand={{ layout: { motion: { durations: [100, 200], easings } } }}
        />
      ).html
    )
  expect(textFor(['ease-out'])).toContain('200ms ease-out')
  expect(textFor([])).toContain('100ms ease')
})

test('says what was not read', () => {
  const text = textOf(renderStyles(<Layout brand={{}} />).html)
  expect(text).toContain('No radius was read.')
  expect(text).toContain('No spacing scale was read.')
  expect(text).toContain('No shadows: hierarchy comes from color and borders.')
  expect(text).toContain('No transitions were read.')
  expect(text).not.toContain('Spacing base')
})

test('no shadows is a dotted box, not a line of text', () => {
  const { css } = renderStyles(<Layout brand={{}} />)
  expect(css).toMatch(/border:\s*2px dotted/)
  const withShadow = renderStyles(
    <Layout brand={{ layout: { shadows: ['0 1px 2px #0003'] } }} />
  ).css
  expect(withShadow).not.toMatch(/border:\s*2px dotted/)
})

test('a shadow sits on the surface, else the background, else white', () => {
  const shadowOn = colors =>
    renderStyles(
      <Layout brand={{ colors, layout: { shadows: ['0 1px 2px #000'] } }} />
    ).html.match(/box-shadow:0 1px 2px #000;background:(#\w+)/)[1]
  expect(shadowOn({ surface: '#F8FAFD', background: '#EEEEEE' })).toBe(
    '#F8FAFD'
  )
  expect(shadowOn({ background: '#EEEEEE' })).toBe('#EEEEEE')
  expect(shadowOn(undefined)).toBe('#FFFFFF')
})

test('a radius box draws its outline in the accent over the white preview', () => {
  const { html } = renderStyles(
    <Layout
      brand={{
        colors: { primary: '#14CECA' },
        layout: { radius: { scale: [8] } }
      }}
    />
  )
  expect(html).toMatch(
    /aria-label="Copy radius xs"[^>]*style="border:2px solid #14CECA;background:#FFFFFF/
  )
})
