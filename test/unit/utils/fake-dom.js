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
})
