import { afterEach, describe, expect, test, vi } from 'vitest'

import { createColorParser } from '../../../../src/components/patterns/Silk/color-parser'

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('silk color parser', () => {
  test('reads a color once and stays white when the context is missing', () => {
    let reads = 0
    vi.stubGlobal('document', {
      createElement: () => ({
        getContext: () => ({
          clearRect () {},
          fillRect () {},
          getImageData () {
            reads += 1
            return { data: [255, 0, 0, 255] }
          }
        })
      })
    })
    const parse = createColorParser()
    expect(parse('red')).toEqual([1, 0, 0])
    expect(parse('red')).toEqual([1, 0, 0])
    expect(reads).toBe(1)

    vi.stubGlobal('document', {
      createElement: () => ({ getContext: () => null })
    })
    expect(createColorParser()('blue')).toEqual([1, 1, 1])
  })
})
