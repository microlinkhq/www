import { describe, expect, test } from 'vitest'
import React from 'react'

import { renderMarkup } from '../../../../utils/render-markup'
import { NAVIGATION_SECTIONS } from '../../../../../src/components/patterns/Toolbar/ToolbarLinks'
import ToolbarDesktopProductsPanel from '../../../../../src/components/patterns/Toolbar/ToolbarDesktopProductsPanel'

const products = () =>
  NAVIGATION_SECTIONS.find(({ label }) => label === 'Products')

describe('toolbar products panel', () => {
  test('shows the changelog entry when one exists', () => {
    const html = renderMarkup(
      <ToolbarDesktopProductsPanel
        section={products()}
        latestChangelogEntry={{
          tag: 'Fixed',
          product: 'Microlink API',
          href: '/changelog/screenshot',
          description: 'Faster captures'
        }}
        onItemClick={() => {}}
      />
    )

    expect(html).toMatch(/<strong[^>]*>Fixed<\/strong> Microlink API:/)
    expect(html).not.toContain('New')
    expect(html).toContain('Faster captures')
    expect(html).toContain('Changelog')
  })

  test('starts an untagged banner label at the product name', () => {
    const html = renderMarkup(
      <ToolbarDesktopProductsPanel
        section={products()}
        latestChangelogEntry={{
          product: 'unavatar.io',
          href: '/changelog',
          description: 'Crossed 1,000 stars.'
        }}
        onItemClick={() => {}}
      />
    )

    expect(html).toMatch(/>unavatar\.io:</)
  })

  test('omits the changelog row when there is no entry', () => {
    const html = renderMarkup(
      <ToolbarDesktopProductsPanel
        section={products()}
        onItemClick={() => {}}
      />
    )

    expect(html).not.toContain('Changelog')
  })
})
