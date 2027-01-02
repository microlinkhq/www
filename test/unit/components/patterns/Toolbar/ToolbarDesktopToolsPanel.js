import { describe, expect, test, vi } from 'vitest'
import React from 'react'

import { renderMarkup } from '../../../../utils/render-markup'
import { NAVIGATION_SECTIONS } from '../../../../../src/components/patterns/Toolbar/ToolbarLinks'
import ToolbarDesktopToolsPanel from '../../../../../src/components/patterns/Toolbar/ToolbarDesktopToolsPanel'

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

const tools = () => NAVIGATION_SECTIONS.find(({ label }) => label === 'Tools')

describe('toolbar tools panel', () => {
  test('announces the latest tool next to the tools index', () => {
    const html = renderMarkup(
      <ToolbarDesktopToolsPanel section={tools()} onItemClick={() => {}} />
    )

    expect(html).toMatch(
      /<strong[^>]*>New<\/strong> Email &amp; Phone Extractor:/
    )
    expect(html).toContain('Contacts from a page or text.')
    expect(html).toContain('See all tools')
    expect(footer.props.entry).toEqual({
      tag: 'New',
      label: 'Email & Phone Extractor:',
      description: 'Contacts from a page or text.',
      href: '/tools/email-extractor',
      eventName: 'New tool: Email & Phone Extractor'
    })
  })

  test('keeps an own-domain latest tool free of the external link icon', () => {
    const section = tools()
    renderMarkup(
      <ToolbarDesktopToolsPanel
        section={{
          ...section,
          footer: { ...section.footer, latest: 'Difftool' }
        }}
        onItemClick={() => {}}
      />
    )

    expect(footer.props.entry).toMatchObject({
      href: 'https://difftool.microlink.io',
      externalIcon: false
    })
  })

  test('omits the latest-tool entry when the footer names nothing in the menu', () => {
    const section = tools()
    const html = renderMarkup(
      <ToolbarDesktopToolsPanel
        section={{
          ...section,
          footer: { ...section.footer, latest: 'Not a tool' }
        }}
        onItemClick={() => {}}
      />
    )

    expect(html).not.toContain('<strong')
    expect(html).toContain('See all tools')
  })
})
