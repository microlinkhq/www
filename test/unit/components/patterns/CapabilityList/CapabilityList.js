import React from 'react'
import { ServerStyleSheet } from 'styled-components'
import { describe, expect, test, vi } from 'vitest'

import { CapabilityList } from '../../../../../src/components/patterns/CapabilityList'
import { renderMarkup } from '../../../../utils/render-markup'
import { colors } from '../../../../../src/theme'

vi.mock('components/elements/Text', async importOriginal => {
  const { compileCssProp } = await import('../../../../utils/compile-css-prop')
  return compileCssProp(await importOriginal())
})

const ITEMS = [
  {
    icon: <svg data-icon='card' />,
    title: 'Rich cards',
    description: 'Cards for any link.',
    links: [{ label: 'Read the docs', href: '/docs/sdk' }]
  },
  {
    icon: <svg data-icon='json' />,
    title: 'Plain JSON',
    description: 'Data for your markup.'
  }
]

const render = props => {
  const sheet = new ServerStyleSheet()
  try {
    const html = renderMarkup(
      sheet.collectStyles(
        <CapabilityList items={ITEMS} accent='#3e55ff' {...props} />
      )
    )
    return { html, css: sheet.getStyleTags() }
  } finally {
    sheet.seal()
  }
}

describe('CapabilityList', () => {
  test('renders links only for the items that have them', () => {
    const { html } = render()
    expect(html).toContain('Rich cards')
    expect(html).toContain('Plain JSON')
    expect(html.match(/<a /g)).toHaveLength(1)
    expect(html).toContain('href="/docs/sdk"')
  })

  test('paints the icons with the accent at the requested size', () => {
    const { css } = render({ iconSize: '40px' })
    expect(css).toContain('color:#3e55ff')
    expect(css).toContain('width:40px;height:40px')
  })

  test('uses two columns on tablets only when asked to', () => {
    expect(render().css).not.toContain('calc(50% - 12px)')
    expect(render({ wrapOnTablet: true }).css).toContain('calc(50% - 12px)')
  })

  test('greys the descriptions only when asked to', () => {
    expect(render().css).not.toContain(`color:${colors.black70}`)
    expect(render({ mutedDescription: true }).css).toContain(
      `color:${colors.black70}`
    )
  })
})
