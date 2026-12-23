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

const render = props =>
  renderMarkup(<Stat value='99.9' unit='%' label='SLA' {...props} />)

describe('Stat', () => {
  test('shows its value, unit and every line of its label', () => {
    const text = textOf(render({ label: ['SLA on', 'paid plans'] }))
    expect(text.replace(/\s+/g, '')).toBe('99.9%SLAonpaidplans')
  })

  test.each([
    [undefined, '20px', '32px'],
    ['medium', '28px', '42px'],
    ['large', '28px', '52px']
  ])('size %s goes from %s on a phone to %s on a desktop', (size, ...sizes) => {
    sizes.forEach(fontSize => expect(render({ size })).toContain(fontSize))
  })

  test('pads its sides only when asked', () => {
    expect(render({})).not.toContain('paddingLeft')
    expect(render({ px: '13px' })).toContain('paddingLeft&quot;:&quot;13px')
  })
})
