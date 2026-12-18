import { describe, expect, test } from 'vitest'

import { DEFAULT_LIGHT } from '../../../../src/components/patterns/Silk/constants'
import { variationShift } from '../../../../src/components/patterns/Silk/math'
import { advance } from '../../../../src/components/patterns/Silk/motion'

const scene = ({
  state: stateOver = {},
  pointer: pointerOver = {},
  waves = [],
  s: settingsOver = {},
  dt = 0.016,
  reduce = false
} = {}) => {
  const state = {
    flow: 0,
    intro: 1,
    touch: 0,
    x: 0,
    y: 0,
    dragX: 0,
    dragY: 0,
    lightX: DEFAULT_LIGHT[0],
    lightY: DEFAULT_LIGHT[1],
    ...stateOver
  }
  const pointer = { x: 0, y: 0, inside: false, ...pointerOver }
  const view = { width: 100, height: 50 }
  const s = {
    paused: true,
    speed: 0,
    intro: true,
    mouseInteraction: false,
    ...settingsOver
  }
  const moving = advance({ state, pointer, view, waves, s, dt, reduce })
  return { state, waves, moving }
}

describe('silk motion', () => {
  test('a settled scene holds still when paused, reduced, or at speed zero', () => {
    expect(scene().moving).toBe(false)
    const paused = scene({ s: { speed: 5 } })
    expect(paused.state.flow).toBe(0)
    expect(paused.moving).toBe(false)
    const stopped = scene({ s: { paused: false, speed: 0 } })
    expect(stopped.state.flow).toBe(0)
    expect(stopped.moving).toBe(false)
    const reduced = scene({
      state: { intro: 0.2, flow: 1 },
      s: { paused: false, speed: 5 },
      reduce: true
    })
    expect(reduced.state.flow).toBe(1)
    expect(reduced.state.intro).toBe(1)
    expect(reduced.moving).toBe(false)
  })

  test('speed moves the flow and an intro that is still running stays below one', () => {
    const running = scene({
      state: { intro: 0 },
      s: { paused: false, speed: 5, intro: true }
    })
    expect(running.state.flow).toBeGreaterThan(0)
    expect(running.state.intro).toBeGreaterThan(0)
    expect(running.state.intro).toBeLessThan(1)
    expect(running.moving).toBe(true)
    expect(scene({ s: { paused: false, speed: 5 } }).moving).toBe(true)
    const held = scene({
      state: { touch: 0 },
      pointer: { inside: true },
      s: { mouseInteraction: true },
      dt: 0.2
    })
    const letGo = scene({
      state: { touch: 1 },
      s: { mouseInteraction: true },
      dt: 0.2
    })
    expect(held.state.touch).toBeGreaterThan(0.4)
    expect(letGo.state.touch).toBeGreaterThan(0.7)
    expect(
      scene({ state: { intro: 0 }, s: { intro: false } }).state.intro
    ).toBe(1)
  })

  test('the first touch jumps to the pointer and a held touch eases toward it', () => {
    const snapped = scene({
      state: { touch: 0, x: 0 },
      pointer: { x: 80, y: 10, inside: true },
      s: { mouseInteraction: true },
      dt: 0.001
    })
    const eased = scene({
      state: { touch: 1, x: 0 },
      pointer: { x: 80, y: 10, inside: true },
      s: { mouseInteraction: true },
      dt: 0.001
    })
    expect(snapped.state.x).toBeGreaterThan(30)
    expect(eased.state.x).toBeLessThan(10)
  })

  test('a pointer near the edge aims the light and one at the center does not', () => {
    const aimed = scene({
      pointer: { x: 100, y: 0, inside: true },
      s: { mouseInteraction: true },
      dt: 0.5
    })
    const centered = scene({
      pointer: { x: 50, y: 25, inside: true },
      s: { mouseInteraction: true },
      dt: 0.5
    })
    expect(aimed.state.lightX).not.toBeCloseTo(DEFAULT_LIGHT[0], 2)
    expect(centered.state.lightX).toBeCloseTo(DEFAULT_LIGHT[0], 5)
  })

  test('a wave older than its life is dropped and a young one stays', () => {
    const { waves } = scene({ waves: [{ age: 10 }, { age: 0.1 }] })
    expect(waves).toHaveLength(1)
    expect(waves[0].age).toBeLessThan(1)
  })

  test('variation zero and a value that is not a number stay put', () => {
    expect(variationShift(0)).toEqual([0, 0])
    expect(variationShift(undefined)).toEqual([0, 0])
    expect(variationShift('nope')).toEqual([0, 0])
    const shift = variationShift(1)
    expect(shift).not.toEqual([0, 0])
    expect(variationShift(1)).toEqual(shift)
  })
})
