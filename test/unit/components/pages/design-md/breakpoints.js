import React from 'react'
import { expect, test } from 'vitest'

import { renderMarkup } from '../../../../utils/render-markup'
import {
  Breakpoints,
  tiersOf
} from '../../../../../src/components/pages/design-md/breakpoints'
import stripe from '../../../../utils/fixtures/brand/stripe.com.json'
import vercel from '../../../../../src/components/pages/design-md/example/light.json'

const valuesOf = breakpoints =>
  Object.fromEntries(
    tiersOf(breakpoints).map(({ token, value }) => [token, value])
  )

test('picks the breakpoint nearest each tier inside its range', () => {
  expect(valuesOf(stripe.layout.breakpoints)).toEqual({
    sm: 640,
    md: 840,
    lg: 970,
    xl: 1285,
    '2xl': 1609
  })
})

test('matches the common values exactly when the site uses them', () => {
  expect(valuesOf([640, 768, 1024, 1280, 1536])).toEqual({
    sm: 640,
    md: 768,
    lg: 1024,
    xl: 1280,
    '2xl': 1536
  })
})

test('leaves a tier empty when no breakpoint falls in its range', () => {
  expect(valuesOf([768, 1280])).toEqual({
    sm: undefined,
    md: 768,
    lg: undefined,
    xl: 1280,
    '2xl': undefined
  })
})

test('lists the breakpoints no tier took', () => {
  const html = renderMarkup(<Breakpoints brand={vercel} />)
  const tiers = new Set(
    tiersOf(vercel.layout.breakpoints).map(({ value }) => value)
  )
  const others = [...new Set(vercel.layout.breakpoints)].filter(
    value => !tiers.has(value)
  )
  expect(html).toContain(`${others.length} more media queries the page uses`)
  expect(html).toContain('aria-label="Copy breakpoint 1024px"')
})

test('renders nothing when the page declares no breakpoints or width', () => {
  expect(renderMarkup(<Breakpoints brand={{ layout: {} }} />)).toBe('')
})

test('says media query for a single one', () => {
  expect(
    renderMarkup(<Breakpoints brand={{ layout: { breakpoints: [500] } }} />)
  ).toContain('1 media query, grouped into tiers')
  expect(
    renderMarkup(
      <Breakpoints brand={{ layout: { breakpoints: [500, 700] } }} />
    )
  ).toContain('1 more media query the page uses')
})
