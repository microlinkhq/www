import React from 'react'
import { describe, expect, test, vi } from 'vitest'

import FeaturedPage from '../../../src/pages/featured'
import FormatsPage from '../../../src/pages/formats'
import NewsletterPage from '../../../src/pages/newsletter'
import PricingPage from '../../../src/pages/pricing'
import SearchPage from '../../../src/pages/search'
import { headingsOf, skippedHeadings } from '../../utils/headings'
import { renderMarkup } from '../../utils/render-markup'

vi.mock('../../data/formats', () => ({
  default: [
    { score: '100%' },
    [{ extension: 'mp4', type: 'video', url: 'https://example.com/file.mp4' }]
  ]
}))
vi.mock('helpers/template', () => ({ template: code => code }))
vi.mock('components/hook/use-oss-total-stars', () => ({
  useOssTotalStars: () => 0
}))
vi.mock('components/patterns/Caption/Caption', async importOriginal => {
  const { compileCssProp } = await import('../../utils/compile-css-prop')
  return compileCssProp(await importOriginal())
})
vi.mock('components/elements/Meta/Meta', () => ({ default: () => null }))
vi.mock('components/patterns/Layout', () => ({
  default: ({ children }) => children
}))

describe.each([
  ['/featured', FeaturedPage],
  ['/formats', FormatsPage],
  ['/newsletter', NewsletterPage],
  ['/pricing', PricingPage],
  ['/search', SearchPage]
])('%s', (url, Page) => {
  const headings = headingsOf(renderMarkup(<Page />, { url }))

  test('has one h1 and never skips a heading level', () => {
    expect(headings.filter(({ level }) => level === 1)).toHaveLength(1)
    expect(skippedHeadings(headings)).toEqual([])
  })
})
