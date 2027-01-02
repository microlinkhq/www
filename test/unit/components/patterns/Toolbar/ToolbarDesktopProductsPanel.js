import { describe, expect, test, vi } from 'vitest'
import React from 'react'

import { renderMarkup } from '../../../../utils/render-markup'
import { NAVIGATION_SECTIONS } from '../../../../../src/components/patterns/Toolbar/ToolbarLinks'
import ToolbarDesktopProductsPanel from '../../../../../src/components/patterns/Toolbar/ToolbarDesktopProductsPanel'

const footer = vi.hoisted(() => ({ props: undefined }))

vi.mock(
  '../../../../../src/components/patterns/Toolbar/ToolbarDesktopPanelFooter',
  async importOriginal => {
    const actual = await importOriginal()
    const { createElement } = await import('react')
    return {
      default: props => {
        footer.props = props
        return createElement(actual.default, props)
      }
    }
  }
)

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
    expect(footer.props.entry).toEqual({
      tag: 'Fixed',
      label: 'Microlink API:',
      description: 'Faster captures',
      href: '/changelog/screenshot',
      eventName: 'Changelog: Microlink API'
    })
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
