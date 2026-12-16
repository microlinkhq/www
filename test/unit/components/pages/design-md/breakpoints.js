import React from 'react'
import { expect, test } from 'vitest'

import { renderMarkup } from '../../../../utils/render-markup'
import { renderStyles } from '../../../../utils/render-styles'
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
  expect(others.length).toBeGreaterThan(0)
  for (const value of others) {
    expect(html).toContain(`aria-label="Copy breakpoint ${value}px"`)
  }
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

test('each tier copies its media query, and xs runs up to the first tier', () => {
  const html = renderMarkup(
    <Breakpoints brand={{ layout: { breakpoints: [500], maxWidth: 1200 } }} />
  )
  expect(html).toContain('&lt;500px')
  expect(html).toContain('≥500px')
  expect(html).toContain('content stops growing at 1200px')
})

test('xs has no width when no tier was matched', () => {
  const html = renderMarkup(
    <Breakpoints brand={{ layout: { maxWidth: 1200 } }} />
  )
  expect(html).not.toContain('&lt;')
  expect(html).not.toContain('≥')
})

test('header cells are bold, body cells regular', () => {
  const { html, css } = renderStyles(
    <Breakpoints brand={{ layout: { breakpoints: [640] } }} />
  )
  const classesOf = tag =>
    html.match(new RegExp(`<${tag} class="([^"]+)"`))[1].split(' ')
  const weightOf = tag =>
    classesOf(tag)
      .map(
        name =>
          css.match(new RegExp(`\\.${name}\\{[^}]*font-weight:(\\w+)`))?.[1]
      )
      .filter(Boolean)
      .pop()
  expect(weightOf('th')).toBe('700')
  expect(weightOf('td')).toBe('400')
})
