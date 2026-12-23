import React from 'react'
import { describe, expect, test, vi } from 'vitest'

import Analytics from '../../../../../src/components/pages/home/analytics?css-prop'
import Pricing from '../../../../../src/components/pages/home/pricing?css-prop'
import Production from '../../../../../src/components/pages/home/production?css-prop'
import Products from '../../../../../src/components/pages/home/products?css-prop'
import { HOME_CONTENT_WIDTH } from '../../../../../src/components/pages/home/catalog'
import { CurrencyProvider } from '../../../../../src/components/hook/use-currency'
import { SECTION_VERTICAL_SPACING, space } from '../../../../../src/theme'
import { styledTree } from '../../../../utils/styled-tree'

vi.mock('components/hook/use-oss-total-stars', () => ({
  useOssTotalStars: () => 1000
}))

const SECTIONS = { Products, Analytics, Pricing, Production }
const DESKTOP = 'min-width: 1200px'

const render = Section =>
  styledTree(
    <CurrencyProvider>
      <Section />
    </CurrencyProvider>
  )

const tagged = name => node => node.nodeName === name
const sectionPadding = space[SECTION_VERTICAL_SPACING.at(-1)]

describe.each(Object.entries(SECTIONS))('the %s section', (_, Section) => {
  const page = render(Section)

  test('opens with one gradient h2, never an h1', () => {
    expect(page.all(tagged('H1'))).toEqual([])
    expect(page.styleOf(page.find(tagged('H2')))).toContain(
      'background-clip:text'
    )
  })

  test('keeps the vertical space every section has', () => {
    const section = page.find(tagged('SECTION'))
    expect(page.mediaStyleOf(section, DESKTOP)).toMatch(
      new RegExp(
        `padding-top:${sectionPadding};padding-bottom:${sectionPadding}`
      )
    )
  })
})

test('the products and production grids share one width and gutter', () => {
  const gridStyle = page => {
    const grid = page.find(node =>
      page.styleOf(node).includes(`max-width:${HOME_CONTENT_WIDTH}`)
    )
    const [gutter] = page.styleOf(grid).match(/padding-left:\d+px/)
    const [wideGutter] = page
      .mediaStyleOf(grid, 'min-width: 768px')
      .match(/padding-left:\d+px/)
    return [gutter, wideGutter]
  }
  expect(gridStyle(render(Products))).toEqual(gridStyle(render(Production)))
})
