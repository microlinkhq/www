import React from 'react'
import { describe, expect, test, vi } from 'vitest'

import { VerticalMenu } from '../../../../../../src/components/pages/home/hero/vertical-menu?css-prop'
import { PRODUCTS } from '../../../../../../src/data/products'
import { styledTree } from '../../../../../utils/styled-tree'

const HOVER = 'hover'
const ACTIVE = "[data-active='true']"

const [vertical] = Object.keys(PRODUCTS)

const menu = styledTree(
  <VerticalMenu
    menuState='open'
    pickVertical={vi.fn()}
    pickProvider={vi.fn()}
    D={{ vertical }}
  />
)
const item = menu.find(node => node.attributes['data-active'] === 'true')

describe('a menu item keeps the color it inherits', () => {
  test.each([
    ['at rest', () => menu.styleOf(item)],
    ['when active', () => menu.styleOf(item, ACTIVE)],
    ['on hover', () => menu.mediaStyleOf(item, HOVER, ':hover')]
  ])('%s', (_, styleOfItem) => {
    expect(styleOfItem()).toContain('color:inherit;')
    expect(styleOfItem()).not.toMatch(/(^|;)color:#/)
  })
})
