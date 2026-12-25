import React from 'react'
import { describe, expect, test } from 'vitest'

import Comparison from '../../../../../src/components/pages/pricing/comparison'
import { CurrencyContext } from '../../../../../src/components/hook/use-currency'
import { breakpoints, colors } from '../../../../../src/theme'
import { renderStyles, styleOf } from '../../../../utils/render-styles'

const PLAN_NAMES = ['Free', 'Paid', 'Business', 'Enterprise']

describe('pricing comparison', () => {
  const { html, css } = renderStyles(<Comparison />, { url: '/pricing' })
  const cellsOfRow = label =>
    html
      .split('<tr')
      .find(row => row.includes(`>${label}</th>`))
      .split('<td')
      .slice(1)
      .map(cell => `<td${cell}`)

  const tableClasses = html.match(/<table class="([^"]*)"/)[1].split(' ')
  const tableRules = tableClasses
    .flatMap(
      name =>
        css.match(new RegExp(`\\.${name}(?![\\w-])[^{}]*\\{[^}]*\\}`, 'g')) ??
        []
    )
    .join('')
  const phoneRules = css
    .split('@media')
    .filter(block => block.startsWith(` (max-width: ${breakpoints[0]})`))
    .join('')

  const marksOfRow = label =>
    cellsOfRow(label).map(cell => cell.match(/aria-label="(Yes|No)"/)?.[1])

  test('marks what each plan includes and what it does not', () => {
    expect(marksOfRow('Dedicated endpoint')).toEqual(['No', 'No', 'No', 'Yes'])
    expect(marksOfRow('Custom cache key')).toEqual(PLAN_NAMES.map(() => 'Yes'))
    expect(marksOfRow('SLA')).toEqual(PLAN_NAMES.map(() => undefined))
  })

  test('states how many requests each plan runs at a time', () => {
    expect(
      cellsOfRow('Concurrency').map(cell => cell.replace(/<[^>]*>/g, ''))
    ).toEqual(['2', '5 to 100', 'Up to 100', 'Custom'])
  })

  test('names the plan of every value, for the stacked phone layout', () => {
    expect(
      cellsOfRow('SLA').map(cell => cell.match(/data-label="([^"]+)"/)[1])
    ).toEqual(PLAN_NAMES)
  })

  test('uses the plain site table: one table, no fills, black text', () => {
    expect(html.match(/<table/g)).toHaveLength(1)
    const cells = html.match(/<t[hd][ >][^>]*>?/g)
    expect(cells.length).toBeGreaterThan(PLAN_NAMES.length)
    for (const cell of cells) {
      expect(styleOf(cell, css, 'background-color')).toBeUndefined()
      expect(styleOf(cell, css, 'color')).not.toBe(colors.secondary)
    }
    expect(tableRules).not.toContain('background')
    expect(tableRules).not.toContain(colors.secondary)
  })

  test('shrinks to its box, so the columns never scroll sideways', () => {
    const table = html.match(/<table[^>]*>/)[0]
    expect(styleOf(table, css, 'min-width')).toBe('0px')
    for (const cell of html.match(/<th[ >][^>]*>?/g)) {
      expect(styleOf(cell, css, 'min-width')).toBeUndefined()
    }
  })

  test('lines up digits across the plan columns', () => {
    const table = html.match(/<table[^>]*>/)[0]
    expect(styleOf(table, css, 'font-variant-numeric')).toBe('tabular-nums')
  })

  test('stacks the four plans two per row on phones', () => {
    expect(phoneRules).toContain(
      'grid-template-columns:repeat(2, minmax(0, 1fr))'
    )
    expect(phoneRules).toMatch(/tbody th\{grid-column:1\s*\/\s*-1;/)
    expect(phoneRules).toMatch(/ td\{text-align:center;/)
  })
})

describe.each([
  [undefined, '2K\u00a0–\u00a0750K req/month'],
  ['US', '2K\u00a0–\u00a0750K req/month'],
  ['IN', '1K\u00a0–\u00a0750K req/month']
])('the paid monthly quota for region %s', (region, range) => {
  test(`starts at the cheapest card on sale there: ${range}`, () => {
    const { html } = renderStyles(
      <CurrencyContext.Provider value={['USD', region]}>
        <Comparison />
      </CurrencyContext.Provider>,
      { url: '/pricing' }
    )
    expect(html).toContain(range)
  })
})
