import React from 'react'
import { afterEach, describe, expect, test, vi } from 'vitest'

import { mountInFakeDom } from '../../utils/fake-dom'

const buttonWith = attribute => {
  if (attribute === 'aria-selected') {
    return <button role='tab' aria-selected='true' />
  }
  return <button role='radio' aria-checked='true' />
}

describe('fake-dom querySelector', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  test.each([
    ['aria-selected', 'aria-checked'],
    ['aria-checked', 'aria-selected']
  ])(
    'finds a node through the %s side of a comma with %s',
    async (present, other) => {
      const dom = await mountInFakeDom(buttonWith(present))
      const node = dom.all(
        candidate => candidate.attributes[present] === 'true'
      )[0]
      const root = node.parentNode
      expect(root.querySelector(`[${other}="true"], [${present}="true"]`)).toBe(
        node
      )
      expect(root.querySelector(`[${present}="true"]`)).toBe(node)
      expect(root.querySelector(`[${other}="true"]`)).toBeNull()
    }
  )

  test('rejects a selector it cannot parse', async () => {
    const dom = await mountInFakeDom(<button role='tab' aria-selected='true' />)
    const root = dom.all(candidate => candidate.attributes.role === 'tab')[0]
      .parentNode
    expect(() => root.querySelector('.tab')).toThrow(
      /fake DOM cannot match the selector/
    )
  })

  test('does not match the element querySelector is called on', async () => {
    const dom = await mountInFakeDom(<button role='tab' aria-selected='true' />)
    const node = dom.all(
      candidate => candidate.attributes['aria-selected'] === 'true'
    )[0]
    expect(node.querySelector('[aria-selected="true"]')).toBeNull()
  })
})
