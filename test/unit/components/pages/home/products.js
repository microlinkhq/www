import React from 'react'
import { describe, expect, test, vi } from 'vitest'

import { PRODUCTS } from '../../../../../src/components/pages/home/catalog'
import Products from '../../../../../src/components/pages/home/products'
import { COLOR_ROLES } from '../../../../../src/helpers/design-md-tokens'
import { BrandPreview } from '../../../../../src/components/pages/home/brand-preview'
import { renderMarkup, textOf } from '../../../../utils/render-markup'

vi.mock('yaml', () => {
  throw new Error('yaml must stay out of the home page bundle')
})

describe('home products grid', () => {
  test('the brand card links to the docs and shows the preview', () => {
    const html = renderMarkup(<Products />)
    expect(html).toContain(`href="${PRODUCTS.brand.href}"`)
    expect(textOf(html)).toContain(
      PRODUCTS.brand.description.replace('&', '&amp;')
    )
    expect(textOf(html)).toContain('primary button')
  })

  test('brand is the only card that sells logos', () => {
    const cards = renderMarkup(<Products />).match(/<h3[^>]*>[^<]*<\/h3>/g)
    const titles = cards.map(card => textOf(card).trim())
    expect(titles).toContain('Brand')
    expect(titles).not.toContain('Logo')
  })

  test('the brand preview names only color roles the API returns', () => {
    const roles = COLOR_ROLES.map(([field]) => field)
    const shown = [
      ...renderMarkup(<BrandPreview />).matchAll(/title="(\w+)"/g)
    ].map(([, role]) => role)
    expect(shown.length).toBeGreaterThan(0)
    expect(roles).toEqual(expect.arrayContaining(shown))
  })
})
