import React from 'react'
import { describe, expect, test } from 'vitest'

import Overlay from '../../../../../src/components/pages/home/overlay?css-prop'
import { ancestorsOf, styledTree } from '../../../../utils/styled-tree'

const overlay = styledTree(<Overlay />)
const grid = overlay.find(node => node.attributes.id === 'animation-overlay')

describe('the moving grid behind the hero', () => {
  test('its still container carries the blur, so a frame costs no new filter', () => {
    const container = ancestorsOf(grid).find(node =>
      overlay.styleOf(node).includes('perspective:')
    )
    expect(overlay.styleOf(container)).toMatch(/filter:blur\(/)
    expect(overlay.styleOf(grid)).toMatch(/animation:\w+ [^;]*infinite/)
    expect(overlay.styleOf(grid)).not.toContain('filter:')
  })

  test('it holds still under reduced motion', () => {
    expect(overlay.mediaStyleOf(grid, 'prefers-reduced-motion')).toContain(
      'animation:none'
    )
  })
})
