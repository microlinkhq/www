import { useEffect, useRef } from 'react'

import { DEFAULT_LIGHT } from './constants'
import { advance } from './motion'
import { createPacer } from './pacer'
import { createRenderer } from './renderer'

export const useSilk = settings => {
  const containerRef = useRef(null)
  const canvasRef = useRef(null)
  const wakeRef = useRef(null)
  const settingsRef = useRef(settings)

  useEffect(() => {
    const container = containerRef.current
    const canvas = canvasRef.current
    const gl = canvas?.getContext('webgl2', {
      alpha: true,
      premultipliedAlpha: true,
      antialias: false,
      depth: false,
      stencil: false
    })
    if (!container || !gl) return undefined

    const motionQuery = window.matchMedia?.('(prefers-reduced-motion: reduce)')
    let reduce = motionQuery?.matches ?? false
    const view = { width: 1, height: 1, ratio: 1 }
    const pointer = { x: 0, y: 0, inside: false }
    const waves = []
    const state = {
      flow: 0,
      intro: settingsRef.current.intro && !reduce ? 0 : 1,
      touch: 0,
      x: 0,
      y: 0,
      dragX: 0,
      dragY: 0,
      lightX: DEFAULT_LIGHT[0],
      lightY: DEFAULT_LIGHT[1]
    }
    let raf = 0
    const pacer = createPacer()
    let visible = true

    const renderer = createRenderer({
      gl,
      canvas,
      view,
      state,
      pointer,
      waves,
      settingsRef
    })
    if (!renderer) return undefined
    const { render } = renderer

    const frame = now => {
      raf = 0
      if (!visible || document.hidden) return
      const dt = pacer.step(now)
      if (dt === null) {
        raf = window.requestAnimationFrame(frame)
        return
      }
      const s = settingsRef.current
      const moving = advance({ state, pointer, view, waves, s, dt, reduce })
      render()
      if (moving) raf = window.requestAnimationFrame(frame)
      else pacer.reset()
    }

    const wake = () => {
      if (!raf && visible && !document.hidden) {
        raf = window.requestAnimationFrame(frame)
      }
    }

    const resize = () => {
      const s = settingsRef.current
      const width = Math.max(1, container.clientWidth)
      const height = Math.max(1, container.clientHeight)
      const ratio = Math.min(s.dpr || window.devicePixelRatio || 1, 2)
      view.width = width
      view.height = height
      view.ratio = ratio
      canvas.width = Math.max(1, Math.round(width * ratio))
      canvas.height = Math.max(1, Math.round(height * ratio))
      render()
      wake()
    }

    const locate = event => {
      const rect = container.getBoundingClientRect()
      const x = event.clientX - rect.left
      const y = event.clientY - rect.top
      return {
        x,
        y,
        inside: x >= 0 && y >= 0 && x <= rect.width && y <= rect.height
      }
    }

    const onPointerMove = event => {
      const s = settingsRef.current
      if (reduce || !s.mouseInteraction) {
        pointer.inside = false
        return
      }
      const point = locate(event)
      pointer.x = point.x
      pointer.y = point.y
      pointer.inside = point.inside
      wake()
    }

    const onPointerDown = event => {
      const s = settingsRef.current
      if (!s.clickRipple || reduce) return
      const point = locate(event)
      if (!point.inside) return
      waves.push({
        x: point.x / view.width,
        y: 1 - point.y / view.height,
        age: 0
      })
      if (waves.length > 4) waves.shift()
      wake()
    }

    const onPointerLeave = () => {
      pointer.inside = false
      wake()
    }

    const onPointerRelease = event => {
      if (event.pointerType !== 'mouse') onPointerLeave()
    }

    const onMotionPreference = () => {
      reduce = motionQuery.matches
      pacer.reset()
      wake()
    }

    const onVisibility = () => {
      pacer.reset()
      wake()
    }

    const resizeObserver = new window.ResizeObserver(resize)
    resizeObserver.observe(container)
    const intersection = new window.IntersectionObserver(entries => {
      visible = entries.some(entry => entry.isIntersecting)
      if (visible) {
        pacer.reset()
        wake()
      }
    })
    intersection.observe(container)
    window.addEventListener('pointermove', onPointerMove, { passive: true })
    window.addEventListener('pointerdown', onPointerDown, { passive: true })
    document.documentElement.addEventListener('pointerleave', onPointerLeave)
    window.addEventListener('pointerup', onPointerRelease, { passive: true })
    window.addEventListener('pointercancel', onPointerRelease, {
      passive: true
    })
    motionQuery?.addEventListener?.('change', onMotionPreference)
    document.addEventListener('visibilitychange', onVisibility)
    resize()

    let lastDpr = settingsRef.current.dpr
    wakeRef.current = () => {
      const s = settingsRef.current
      if (s.dpr !== lastDpr) {
        lastDpr = s.dpr
        resize()
        return
      }
      if (!raf) render()
      wake()
    }

    return () => {
      window.cancelAnimationFrame(raf)
      wakeRef.current = null
      resizeObserver.disconnect()
      intersection.disconnect()
      window.removeEventListener('pointermove', onPointerMove)
      window.removeEventListener('pointerdown', onPointerDown)
      document.documentElement.removeEventListener(
        'pointerleave',
        onPointerLeave
      )
      window.removeEventListener('pointerup', onPointerRelease)
      window.removeEventListener('pointercancel', onPointerRelease)
      motionQuery?.removeEventListener?.('change', onMotionPreference)
      document.removeEventListener('visibilitychange', onVisibility)
      renderer.dispose()
      if (!canvas.isConnected) {
        gl.getExtension('WEBGL_lose_context')?.loseContext()
      }
    }
  }, [])

  useEffect(() => {
    settingsRef.current = settings
    wakeRef.current?.()
  })

  return { containerRef, canvasRef }
}
