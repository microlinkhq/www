import React from 'react'
import { describe, expect, test } from 'vitest'

import { NavButtons } from '../../../../../src/components/patterns/BrowserToolbar/NavButtons'
import { renderWithStyles } from '../../../../utils/highlight-row'

const render = props =>
  renderWithStyles(
    <NavButtons navIndex={0} navStack={['first', 'second']} {...props} />
  )

const disabledIn = html =>
  [...html.matchAll(/<button[^>]*>/g)].map(([tag]) => tag.includes('disabled'))

describe('NavButtons', () => {
  test('disables the direction that has nowhere to go', () => {
    expect(disabledIn(render().html)).toEqual([true, false])
    expect(disabledIn(render({ navIndex: 1 }).html)).toEqual([false, true])
  })

  test('keeps the site focus ring offset unless it gets its own', () => {
    expect(render().css).not.toContain('outline-offset')
    expect(render({ outlineOffset: '3px' }).css).toContain('outline-offset:3px')
  })
})
