import React from 'react'
import { describe, expect, test, vi } from 'vitest'

import { Stat } from '../../../../../src/components/patterns/Timings'
import { renderMarkup, textOf } from '../../../../utils/render-markup'

const styledDiv = vi.hoisted(() => async () => {
  const { styleOf } = await import('../../../../utils/style-of')
  return {
    default: ({ css, children }) => (
      <div data-style={styleOf(css)}>{children}</div>
    )
  }
})

vi.mock('components/elements/Subhead', styledDiv)
vi.mock('components/elements/Flex', styledDiv)
vi.mock('components/elements/Caps', styledDiv)
vi.mock('components/patterns/Caption/Caption', styledDiv)

const render = props =>
  renderMarkup(<Stat value='99.9' unit='%' label='SLA' {...props} />)

const stylesOf = html =>
  Array.from(html.matchAll(/data-style="([^"]*)"/g), ([, style]) =>
    JSON.parse(style.replaceAll('&quot;', '"'))
  )

describe('Stat', () => {
  test('shows its value, unit and every line of its label', () => {
    const text = textOf(render({ label: ['SLA on', 'paid plans'] }))
    expect(text.replace(/\s+/g, '')).toBe('99.9%SLAonpaidplans')
  })

  test.each([
    [undefined, ['20px', '32px'], '4px', '4px', ['12px', '16px']],
    ['medium', ['28px', '42px'], '4px', '8px', ['14px', '20px']],
    ['large', ['28px', '52px'], '8px', '8px', ['14px', '20px']]
  ])('sizes its value and label for size %s', (size, ...expected) => {
    const [, value, unit, caption, label] = stylesOf(render({ size }))
    const phoneAndDesktop = style => [
      style.fontSize,
      style['@media screen and (min-width: 1200px)'].fontSize
    ]

    expect([
      phoneAndDesktop(value),
      unit.marginLeft,
      caption.paddingTop,
      phoneAndDesktop(label)
    ]).toEqual(expected)
  })

  test('pads its sides only when asked', () => {
    expect(render({})).not.toContain('paddingLeft')
    expect(render({ px: '13px' })).toContain('paddingLeft&quot;:&quot;13px')
  })
})
