import React from 'react'
import { describe, expect, test, vi } from 'vitest'

import Comparison from '../../../../../src/components/pages/pricing/comparison'
import { CurrencyContext } from '../../../../../src/components/hook/use-currency'
import { colors } from '../../../../../src/theme'
import { renderStyles, styleOf } from '../../../../utils/render-styles'

vi.mock('components/elements/Text', async importOriginal => {
  const { compileCssProp } = await import('../../../../utils/compile-css-prop')
  return compileCssProp(await importOriginal())
})
vi.mock('components/icons/Lucide', async importOriginal => {
  const { compileCssProp } = await import('../../../../utils/compile-css-prop')
  return compileCssProp(await importOriginal())
})

const PLAN_NAMES = ['Free', 'Paid', 'Business', 'Enterprise']
const PAID_COLUMN = [false, true, false, false]

describe('pricing comparison', () => {
  const { html, css } = renderStyles(<Comparison />, { url: '/pricing' })
  const tagsWithRole = role =>
    html.match(new RegExp(`<\\w+[^>]*role="${role}"[^>]*>`, 'g'))

  const cellsOfRow = label => {
    const row = html
      .split('role="row"')
      .find(chunk => chunk.includes(`>${label}<`))
    return row.split('role="cell"').slice(1)
  }

  const marksOfRow = label =>
    cellsOfRow(label).map(
      cell => cell.match(/aria-label="(Included|Not included)"/)?.[1]
    )

  test('marks what each plan includes and what it does not', () => {
    expect(marksOfRow('Dedicated endpoint')).toEqual([
      'Not included',
      'Not included',
      'Not included',
      'Included'
    ])
    expect(marksOfRow('Custom cache key')).toEqual(
      PLAN_NAMES.map(() => 'Included')
    )
    expect(marksOfRow('SLA')).toEqual(PLAN_NAMES.map(() => undefined))
  })

  test('states how many requests each plan runs at a time', () => {
    expect(
      cellsOfRow('Concurrency').map(cell =>
        cell.replace(/^[^>]*>|<[^>]*>/g, '').replace(/<[^>]*$/, '')
      )
    ).toEqual(['2', '5 to 100', 'Up to 100', 'Custom'])
  })

  test('highlights the Paid column of the table', () => {
    const [, ...planHeaders] = tagsWithRole('columnheader')
    expect(
      planHeaders.map(tag => styleOf(tag, css, 'color') === colors.secondary)
    ).toEqual(PAID_COLUMN)

    const cells = tagsWithRole('cell')
    const highlighted = cells.map(
      tag => styleOf(tag, css, 'background-color') === colors.pink0
    )
    expect(highlighted).toEqual(cells.map((_, i) => PAID_COLUMN[i % 4]))
  })

  test('highlights the Paid card on small screens', () => {
    const titles = PLAN_NAMES.map(name => {
      const [match] = [
        ...html.matchAll(
          new RegExp(`<div[^>]*class="[^"]*"[^>]*>${name}<`, 'g')
        )
      ].at(-1)
      return match
    })
    expect(titles.map(tag => styleOf(tag, css, 'color'))).toEqual(
      PAID_COLUMN.map(isPro => (isPro ? colors.secondary : colors.black))
    )
    expect(titles.map(tag => styleOf(tag, css, 'background-color'))).toEqual(
      PAID_COLUMN.map(isPro => (isPro ? colors.pink0 : colors.white))
    )
  })
})

describe.each([
  [undefined, '2K – 750K req/month'],
  ['US', '2K – 750K req/month'],
  ['IN', '1K – 750K req/month']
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
