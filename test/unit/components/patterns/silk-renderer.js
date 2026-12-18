import { beforeEach, describe, expect, test, vi } from 'vitest'

import { createRenderer } from '../../../../src/components/patterns/Silk/renderer'

const recorded = []

vi.mock('../../../../src/components/patterns/Silk/program', () => ({
  link (gl) {
    gl.links += 1
    const failed =
      gl.fail === 'all' ||
      (gl.fail === 'field' && gl.links === 1) ||
      (gl.fail === 'composite' && gl.links === 2)
    if (failed) return null
    return {
      program: { id: gl.links },
      uniforms: new Proxy({}, { get: (_, key) => key })
    }
  }
}))

vi.mock('../../../../src/components/patterns/Silk/color-parser', () => ({
  createColorParser: () => () => [0, 0, 0]
}))

const glOf = fail => {
  const gl = {
    fail,
    links: 0,
    ARRAY_BUFFER: 'ARRAY_BUFFER',
    STATIC_DRAW: 'STATIC_DRAW',
    FLOAT: 'FLOAT',
    TEXTURE_2D: 'TEXTURE_2D',
    RGBA8: 'RGBA8',
    RGBA: 'RGBA',
    UNSIGNED_BYTE: 'UNSIGNED_BYTE',
    TEXTURE_MIN_FILTER: 'TEXTURE_MIN_FILTER',
    LINEAR_MIPMAP_LINEAR: 'LINEAR_MIPMAP_LINEAR',
    TEXTURE_MAG_FILTER: 'TEXTURE_MAG_FILTER',
    LINEAR: 'LINEAR',
    TEXTURE_WRAP_S: 'TEXTURE_WRAP_S',
    TEXTURE_WRAP_T: 'TEXTURE_WRAP_T',
    CLAMP_TO_EDGE: 'CLAMP_TO_EDGE',
    FRAMEBUFFER: 'FRAMEBUFFER',
    COLOR_ATTACHMENT0: 'COLOR_ATTACHMENT0',
    TRIANGLES: 'TRIANGLES',
    TEXTURE0: 'TEXTURE0'
  }
  return new Proxy(gl, {
    get (target, prop) {
      if (prop in target) return target[prop]
      return (...args) => {
        recorded.push([prop, args])
        return { id: prop }
      }
    }
  })
}

const settings = (over = {}) => ({
  variation: 0,
  scale: 1,
  rotation: 0,
  wave: 1,
  ripple: 1,
  interactionStrength: 1,
  color: '#7B7481',
  sheenColor: '#ffffff',
  noiseIntensity: 1,
  depth: 0.5,
  sheen: 0.5,
  glow: 0,
  lightMode: false,
  fade: 0,
  ...over
})

const rendererOf = (gl, over) =>
  createRenderer({
    gl,
    canvas: { width: 80, height: 40 },
    view: { width: 100, height: 50, ratio: 1 },
    state: {
      flow: 0,
      intro: 1,
      x: 0,
      y: 0,
      touch: 0,
      dragX: 0,
      dragY: 0,
      lightX: 0,
      lightY: 0
    },
    waves: [],
    settingsRef: { current: settings(over) }
  })

const calls = name => recorded.filter(([called]) => called === name)

beforeEach(() => {
  recorded.length = 0
})

describe('silk renderer', () => {
  test('glow draws into a bloom target and a repeat of the same size uploads once', () => {
    const renderer = rendererOf(glOf(), { glow: 1 })
    renderer.render()
    renderer.render()
    const targets = calls('bindFramebuffer').map(([, args]) => args[1])
    expect(targets).toContain(null)
    expect(
      targets.some(target => target && target.id === 'createFramebuffer')
    ).toBe(true)
    expect(calls('texImage2D')).toHaveLength(1)
  })

  test('no glow composites straight to the screen', () => {
    rendererOf(glOf(), { glow: 0 }).render()
    expect(calls('bindFramebuffer')).toEqual([
      ['bindFramebuffer', ['FRAMEBUFFER', null]]
    ])
    expect(calls('texImage2D')).toHaveLength(0)
  })

  test('light mode is on or off as a single uniform', () => {
    const settingsRef = { current: settings({ lightMode: false }) }
    const renderer = createRenderer({
      gl: glOf(),
      canvas: { width: 80, height: 40 },
      view: { width: 100, height: 50, ratio: 1 },
      state: {
        flow: 0,
        intro: 1,
        x: 0,
        y: 0,
        touch: 0,
        dragX: 0,
        dragY: 0,
        lightX: 0,
        lightY: 0
      },
      waves: [],
      settingsRef
    })
    const light = () =>
      calls('uniform1f').filter(([, args]) => args[0] === 'uLightMode')
    renderer.render()
    expect(light().at(-1)[1][1]).toBe(0)
    settingsRef.current = settings({ lightMode: true })
    renderer.render()
    expect(light().at(-1)[1][1]).toBe(1)
  })

  test('either shader failing to link leaves no renderer', () => {
    expect(rendererOf(glOf('field'))).toBeUndefined()
    expect(rendererOf(glOf('composite'))).toBeUndefined()
    expect(rendererOf(glOf('all'))).toBeUndefined()
  })
})
