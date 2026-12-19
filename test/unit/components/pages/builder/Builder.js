import React from 'react'
import { describe, expect, test, vi } from 'vitest'

import Builder from '../../../../../src/components/pages/builder/Builder'
import { mountInFakeDom } from '../../../../utils/fake-dom'

vi.mock('components/patterns/MultiCodeEditor/MultiCodeEditor', () => ({
  default: () => null
}))

describe('Builder option groups', () => {
  test('every group is a named radio group, the unlabelled theme one included', async () => {
    const dom = await mountInFakeDom(<Builder />, {
      window: { matchMedia: () => ({ matches: false }) }
    })
    const groupNames = () =>
      dom
        .all(node => node.attributes.role === 'radiogroup')
        .map(node => node.attributes['aria-label'])
    const checked = () =>
      dom
        .all(node => node.attributes['aria-checked'] === 'true')
        .map(node => node.textContent)
    const [colors] = dom.all(
      node => node.nodeName === 'BUTTON' && node.textContent === 'Colors'
    )

    await dom.click(colors)

    expect(groupNames()).toEqual(['Size', 'Image position', 'Theme'])
    expect(checked().slice(0, 2)).toEqual(['Medium', 'Top'])
    await dom.unmount()
  })
})
