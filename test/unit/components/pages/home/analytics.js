import React from 'react'
import { describe, expect, test } from 'vitest'

import Analytics from '../../../../../src/components/pages/home/analytics?css-prop'
import { colors, layout } from '../../../../../src/theme'
import { styledTree } from '../../../../utils/styled-tree'

const band = styledTree(<Analytics />)
const section = band.find(node => node.nodeName === 'SECTION')
const title = band.find(node => node.nodeName === 'H2')
const globe = band.find(node => node.nodeName === 'IMG')

describe('the analytics band', () => {
  test('the title names the section and scales with the screen', () => {
    expect(title.textContent).toBe('Fast anywhere')
    expect(section.attributes['aria-labelledby']).toBe(title.attributes.id)
    expect(band.styleOf(title)).toMatch(/font-size:clamp\(/)
    expect(band.styleOf(title)).toContain('background-clip:text')
  })

  test('the globe covers the title, tinted through its own shape', () => {
    const { src, alt } = globe.attributes
    expect(alt).toBe('Global edge network')
    expect(band.indexOf(globe)).toBeGreaterThan(band.indexOf(title))
    const tint = band.styleOf(globe.parentNode.childNodes[1])
    expect(tint).toContain(`;mask-image:url(${src})`)
    expect(tint).toContain('mix-blend-mode:multiply')
  })

  test('the globe fades into the page', () => {
    expect(band.css).toContain(`linear-gradient(transparent, ${colors.white})`)
  })

  test('the four numbers fit two columns on phones and four on desktop', () => {
    const grid = band.find(node =>
      band.styleOf(node).includes('grid-template-columns:')
    )
    expect(grid.childNodes).toHaveLength(4)
    expect(band.styleOf(grid)).toContain('repeat(2, minmax(0, 1fr))')
    expect(band.mediaStyleOf(grid, 'min-width')).toContain(
      'repeat(4, minmax(0, 1fr))'
    )
    expect(band.styleOf(grid)).toContain(`max-width:${layout.large}`)
    for (const stat of grid.childNodes) {
      const [value] = stat.childNodes
      expect(band.styleOf(value)).toContain('font-variant-numeric:tabular-nums')
    }
  })

  test('a number never breaks from its unit', () => {
    expect(band.html).toContain('42\u00a0TB')
  })
})
