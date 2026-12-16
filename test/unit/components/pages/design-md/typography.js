import React from 'react'
import { expect, test } from 'vitest'

import { renderMarkup } from '../../../../utils/render-markup'
import { Typography } from '../../../../../src/components/pages/design-md/typography'
import { FONT_STATUS } from '../../../../../src/components/pages/design-md/use-brand-fonts'

const textOf = html => html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ')

const BRAND = {
  typography: {
    fonts: [
      { family: 'Inter', role: 'body', source: 'google', variable: true },
      { family: 'Mono', role: 'code', source: 'system' }
    ],
    scale: {
      h1: { font: 'Inter', size: 48, weight: 700, letterSpacing: -0.5 },
      body: { font: 'Inter', size: 16, weight: 400, lineHeight: 24 },
      code: { font: 'Mono', size: 14, weight: 400 }
    }
  }
}

const render = (brand, fontStatus = {}) =>
  textOf(
    renderMarkup(
      <Typography brand={brand} name='Acme' fontStatus={fontStatus} />
    )
  )

test('headings show the brand name, body the pangram, code a code line', () => {
  const text = render(BRAND)
  expect(text).toMatch(/h1 · 48px · 700 tracking -0.5px Acme/)
  expect(text).toMatch(/line 24px The quick brown fox/)
  expect(text).toContain('const answer = await brand(url)')
})

test('a spec line leaves out what was not measured', () => {
  const text = render(BRAND)
  expect(text).toMatch(/headline-lg h1 · 48px · 700 tracking -0.5px Acme/)
  expect(text).toMatch(/code code · 14px · 400 const/)
})

test('each font lists its role, source and whether it is variable', () => {
  const text = render(BRAND, { Inter: FONT_STATUS.failed })
  expect(text).toContain(
    'Inter body · google · variable file blocked, showing fallback'
  )
  expect(text).toContain('Mono code · system loading…')
})

test('says so when no type scale was read', () => {
  const text = render({ typography: { fonts: [], scale: {} } })
  expect(text).toContain('No type scale was read from this page.')
  expect(text).toContain('0 fonts · 0 styles')
})

test('a spec line leaves out a weight that was not read', () => {
  const text = render({
    typography: {
      fonts: [],
      scale: { body: { font: 'Inter', size: 16, weight: null } }
    }
  })
  expect(text).toMatch(/body-md body · 16px The quick/)
})
