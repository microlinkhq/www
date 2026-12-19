import React from 'react'
import { describe, expect, test } from 'vitest'

import { Products } from '../../../../../src/components/pages/api/products'
import { BUILD } from '../../../../../src/components/pages/api/shared'
import {
  PRODUCTS,
  PRODUCT_TILES
} from '../../../../../src/components/pages/home/catalog'
import { renderMarkup, textOf } from '../../../../utils/render-markup'

describe('api products grid', () => {
  test('the brand card uses the catalog brand entry', () => {
    const brand = BUILD.find(product => product.label === 'Brand API')
    expect(brand).toMatchObject({
      label: 'Brand API',
      href: PRODUCTS.brand.href,
      tile: PRODUCT_TILES.brand
    })
    expect(BUILD.map(product => product.label)).not.toContain('Logo API')
  })

  test('the rendered grid sells Brand API and not Logo API', () => {
    const html = renderMarkup(<Products />)
    const text = textOf(html)
    expect(text).toContain('Brand API')
    expect(text).toContain('Extract a brand')
    expect(html).toContain(`href="${PRODUCTS.brand.href}"`)
    expect(text).not.toContain('Logo API')
  })
})
