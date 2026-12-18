import { describe, expect, test } from 'vitest'

import { link } from '../../../../src/components/patterns/Silk/program'

const createGl = (over = {}) => {
  const deleted = { shaders: 0, programs: 0 }
  return {
    VERTEX_SHADER: 1,
    FRAGMENT_SHADER: 2,
    COMPILE_STATUS: 3,
    LINK_STATUS: 4,
    ACTIVE_UNIFORMS: 5,
    deleted,
    createShader: () => ({}),
    shaderSource (shader) {
      if (!shader) throw new Error('no shader')
    },
    compileShader () {},
    getShaderParameter: () => true,
    deleteShader () {
      deleted.shaders += 1
    },
    createProgram: () => ({}),
    attachShader (program) {
      if (!program) throw new Error('no program')
    },
    bindAttribLocation () {},
    linkProgram () {},
    deleteProgram () {
      deleted.programs += 1
    },
    getProgramParameter: (_, pname) => (pname === 4 ? true : 0),
    getActiveUniform: () => ({ name: 'uTime' }),
    getUniformLocation: (_, name) => name,
    ...over
  }
}

describe('silk program', () => {
  test('a shader or program the context refuses is dropped', () => {
    expect(link(createGl({ createShader: () => null }), 'fragment')).toBeNull()
    const failed = createGl({ getShaderParameter: () => false })
    expect(link(failed, 'fragment')).toBeNull()
    expect(failed.deleted.shaders).toBeGreaterThan(0)
    expect(link(createGl({ createProgram: () => null }), 'fragment')).toBeNull()
    const unlinked = createGl({ getProgramParameter: () => false })
    expect(link(unlinked, 'fragment')).toBeNull()
    expect(unlinked.deleted.programs).toBe(1)
  })

  test('linked uniforms drop the array suffix and skip an empty slot', () => {
    const gl = createGl({
      getProgramParameter: (_, pname) => {
        if (pname === 4) return true
        if (pname === 5) return 2
        return 0
      },
      getActiveUniform: (_, index) =>
        index === 0 ? { name: 'uWaves[0]' } : null
    })
    expect(link(gl, 'fragment').uniforms).toEqual({ uWaves: 'uWaves[0]' })
  })
})
