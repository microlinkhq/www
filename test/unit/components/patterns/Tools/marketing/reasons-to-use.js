import React from 'react'
import { describe, expect, test, vi } from 'vitest'

import { ReasonsToUse } from '../../../../../../src/components/patterns/Tools/marketing/reasons-to-use'
import themeSpec from '../../../../../../src/theme'
import { renderMarkup } from '../../../../../utils/render-markup'

vi.mock('components/elements/Box', () => ({
  default: ({ css, children }) => (
    <div data-style={css && JSON.stringify(css({ theme: themeSpec }))}>
      {children}
    </div>
  )
}))

const render = props =>
  renderMarkup(
    <ReasonsToUse
      title='Why choose us'
      reasons={[{ title: 'Fast', description: 'Very.' }]}
      {...props}
    />
  )

const gridStyle = html =>
  html.match(/data-style="([^"]*)"/)[1].replaceAll('&quot;', '"')

describe('ReasonsToUse', () => {
  test('puts the intro between the title and the reasons', () => {
    const html = render({ intro: 'Because.' })

    expect(html.indexOf('Because.')).toBeGreaterThan(
      html.indexOf('Why choose us')
    )
    expect(html.indexOf('Because.')).toBeLessThan(html.indexOf('Fast'))
    expect(html.match(/<h3/g)).toHaveLength(2)
  })

  test('renders no empty caption without an intro', () => {
    expect(render().match(/<h3/g)).toHaveLength(1)
  })

  test('leaves more room above the reasons without an intro', () => {
    expect(gridStyle(render())).not.toBe(
      gridStyle(render({ intro: 'Because.' }))
    )
  })
})
