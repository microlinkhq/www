import { describe, expect, test, vi } from 'vitest'

import {
  applyScale,
  applySize
} from '../../../../../../src/components/pages/html-to-image/tool/output-bar'

describe('applyScale', () => {
  test('stores the menu value as a number', () => {
    const changeOption = vi.fn()
    applyScale('2', changeOption)
    applyScale('1', changeOption)
    expect(changeOption).toHaveBeenNthCalledWith(1, 'scale', 2)
    expect(changeOption).toHaveBeenNthCalledWith(2, 'scale', 1)
  })
})

describe('applySize', () => {
  test('sets both sides of a known preset', () => {
    const changeSize = vi.fn()
    applySize('story', changeSize)
    expect(changeSize).toHaveBeenCalledWith(
      expect.objectContaining({ width: 1080, height: 1920 })
    )
  })

  test('ignores a value that is not a preset', () => {
    const changeSize = vi.fn()
    applySize('custom', changeSize)
    applySize('nope', changeSize)
    expect(changeSize).not.toHaveBeenCalled()
  })
})
