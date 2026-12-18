import { createColorParser } from './color-parser'
import { INTRO_RUSH, WAVE_LIFE } from './constants'
import { ease, variationShift } from './math'
import { link } from './program'
import { COMPOSITE, FIELD } from './shaders'

export const createRenderer = ({
  gl,
  canvas,
  view,
  state,
  waves,
  settingsRef
}) => {
  const fieldProgram = link(gl, FIELD)
  const compositeProgram = link(gl, COMPOSITE)
  if (!fieldProgram || !compositeProgram) return undefined

  const buffer = gl.createBuffer()
  const vao = gl.createVertexArray()
  gl.bindVertexArray(vao)
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer)
  gl.bufferData(
    gl.ARRAY_BUFFER,
    new Float32Array([-1, -1, 3, -1, -1, 3]),
    gl.STATIC_DRAW
  )
  gl.enableVertexAttribArray(0)
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0)

  const texture = gl.createTexture()
  const framebuffer = gl.createFramebuffer()
  const target = { width: 0, height: 0 }
  const sizeTarget = (width, height) => {
    if (target.width === width && target.height === height) return
    target.width = width
    target.height = height
    gl.bindTexture(gl.TEXTURE_2D, texture)
    gl.texImage2D(
      gl.TEXTURE_2D,
      0,
      gl.RGBA8,
      width,
      height,
      0,
      gl.RGBA,
      gl.UNSIGNED_BYTE,
      null
    )
    gl.texParameteri(
      gl.TEXTURE_2D,
      gl.TEXTURE_MIN_FILTER,
      gl.LINEAR_MIPMAP_LINEAR
    )
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
    gl.bindFramebuffer(gl.FRAMEBUFFER, framebuffer)
    gl.framebufferTexture2D(
      gl.FRAMEBUFFER,
      gl.COLOR_ATTACHMENT0,
      gl.TEXTURE_2D,
      texture,
      0
    )
  }

  const toRgb = createColorParser()
  const waveData = new Float32Array(16)

  const setShared = (uniforms, width, height, s, unfold) => {
    const [shiftX, shiftY] = variationShift(s.variation)
    gl.uniform2f(uniforms.uView, width, height)
    gl.uniform1f(uniforms.uScale, s.scale)
    gl.uniform1f(uniforms.uRotation, s.rotation)
    gl.uniform1f(uniforms.uTime, state.flow - INTRO_RUSH * (1 - unfold))
    gl.uniform1f(uniforms.uWave, s.wave)
    gl.uniform1f(uniforms.uRipple, s.ripple)
    gl.uniform1f(uniforms.uFold, 0.25 + 0.75 * unfold)
    gl.uniform2f(uniforms.uShift, shiftX, shiftY)
    gl.uniform4f(
      uniforms.uPointer,
      state.x / view.width,
      1 - state.y / view.height,
      state.touch * s.interactionStrength,
      0.32
    )
    gl.uniform2f(uniforms.uDrag, state.dragX, state.dragY)
    gl.uniform4fv(uniforms.uWaves, waveData)
  }

  const render = () => {
    const s = settingsRef.current
    const unfold = ease(state.intro)
    const presence = 1 - Math.pow(1 - state.intro, 3)
    gl.bindVertexArray(vao)

    waveData.fill(0)
    waves.slice(-4).forEach((item, index) => {
      waveData.set(
        [
          item.x,
          item.y,
          item.age * 0.6,
          Math.exp(-item.age / (WAVE_LIFE * 0.45))
        ],
        index * 4
      )
    })

    if (s.glow > 0) {
      sizeTarget(
        Math.max(1, Math.round(canvas.width / 4)),
        Math.max(1, Math.round(canvas.height / 4))
      )
      gl.bindFramebuffer(gl.FRAMEBUFFER, framebuffer)
      gl.viewport(0, 0, target.width, target.height)
      gl.useProgram(fieldProgram.program)
      setShared(fieldProgram.uniforms, target.width, target.height, s, unfold)
      gl.drawArrays(gl.TRIANGLES, 0, 3)
      gl.bindTexture(gl.TEXTURE_2D, texture)
      gl.generateMipmap(gl.TEXTURE_2D)
    }

    const c = compositeProgram.uniforms
    gl.bindFramebuffer(gl.FRAMEBUFFER, null)
    gl.viewport(0, 0, canvas.width, canvas.height)
    gl.useProgram(compositeProgram.program)
    setShared(c, canvas.width, canvas.height, s, unfold)
    gl.uniform3fv(c.uColor, toRgb(s.color))
    gl.uniform3fv(c.uSheenColor, toRgb(s.sheenColor))
    gl.uniform1f(c.uNoiseIntensity, s.noiseIntensity)
    gl.uniform1f(c.uDepth, s.depth)
    gl.uniform1f(c.uSheen, s.sheen)
    gl.uniform1f(c.uGlow, s.glow)
    gl.uniform1f(c.uLightMode, s.lightMode ? 1 : 0)
    gl.uniform3f(
      c.uLight,
      state.lightX,
      state.lightY,
      state.touch * s.interactionStrength
    )
    gl.uniform2f(c.uStep, view.ratio / canvas.width, view.ratio / canvas.height)
    gl.uniform1f(c.uPresence, presence)
    gl.uniform1f(c.uFade, s.fade)
    gl.activeTexture(gl.TEXTURE0)
    gl.bindTexture(gl.TEXTURE_2D, texture)
    gl.uniform1i(c.uBloom, 0)
    gl.drawArrays(gl.TRIANGLES, 0, 3)
  }

  const dispose = () => {
    gl.deleteTexture(texture)
    gl.deleteFramebuffer(framebuffer)
    gl.deleteProgram(fieldProgram.program)
    gl.deleteProgram(compositeProgram.program)
    gl.deleteBuffer(buffer)
    gl.deleteVertexArray(vao)
  }

  return { render, dispose }
}
