import { describe, expect, test } from 'vitest'

import { createPacer } from '../../../../src/components/patterns/Aurora/pacer'

const drawnFrames = (pacer, hz) =>
  Array.from({ length: hz }, (_, index) =>
    pacer.step(1000 + (index * 1000) / hz)
  ).filter(step => step !== null).length

describe('aurora frame pacing', () => {
  test.each([60, 120])('draws about 30 frames a second at %s Hz', hz => {
    expect(drawnFrames(createPacer(), hz)).toBe(30)
  })

  test('the first frame draws and one that comes too soon is skipped', () => {
    const pacer = createPacer()
    expect(pacer.step(1000)).toBeGreaterThan(0)
    expect(pacer.step(1016)).toBeNull()
    expect(pacer.step(1034)).toBeCloseTo(0.034)
  })

  test('a long gap advances one capped step, and a reset starts over', () => {
    const pacer = createPacer()
    pacer.step(1000)
    expect(pacer.step(9000)).toBe(0.05)
    pacer.reset()
    expect(pacer.step(9001)).toBeGreaterThan(0)
  })
})
