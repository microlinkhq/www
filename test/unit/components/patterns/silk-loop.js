import React from 'react'
import { afterEach, describe, expect, test, vi } from 'vitest'

import { Silk } from '../../../../src/components/patterns/Silk'
import { useSilk } from '../../../../src/components/patterns/Silk/use-silk'
import { mountInFakeDom } from '../../../utils/fake-dom'

const { sessions, control } = vi.hoisted(() => ({
  sessions: [],
  control: { fail: false }
}))

vi.mock('../../../../src/components/patterns/Silk/renderer', () => ({
  createRenderer: args => {
    if (control.fail) return undefined
    args.renders = 0
    sessions.push(args)
    return {
      render () {
        args.renders += 1
      },
      dispose () {
        args.disposed = true
      }
    }
  }
}))

const Bare = ({ attachContainer }) => {
  const { containerRef, canvasRef } = useSilk({ intro: true, dpr: 1 })
  return (
    <div ref={attachContainer ? containerRef : undefined}>
      <canvas ref={canvasRef} />
    </div>
  )
}

const mountSilk = async ({
  element,
  gl = {},
  pixelRatio = 1,
  reduced,
  hidden = false
}) => {
  const frames = []
  const listeners = []
  let intersect = () => {}
  class ResizeObserver {
    observe () {}
    disconnect () {}
  }
  class IntersectionObserver {
    constructor (callback) {
      intersect = entries => callback(entries)
    }

    observe () {}
    disconnect () {}
  }
  const dom = await mountInFakeDom(element, {
    window: {
      devicePixelRatio: pixelRatio,
      requestAnimationFrame (fn) {
        frames.push(fn)
        return frames.length
      },
      cancelAnimationFrame () {},
      addEventListener (type, fn) {
        listeners.push([type, fn])
      },
      removeEventListener (type, fn) {
        const index = listeners.findIndex(
          ([name, handler]) => name === type && handler === fn
        )
        if (index >= 0) listeners.splice(index, 1)
      },
      ResizeObserver,
      IntersectionObserver,
      ...(typeof reduced === 'boolean'
        ? {
            matchMedia: () => ({
              matches: reduced,
              addEventListener () {},
              removeEventListener () {}
            })
          }
        : {})
    },
    enhance (node) {
      node.clientWidth = 100
      node.clientHeight = 50
      node.isConnected = true
      node.ownerDocument.hidden = hidden
      node.getBoundingClientRect = () => ({
        left: 0,
        top: 0,
        width: 100,
        height: 50
      })
      if (node.nodeName === 'CANVAS') node.getContext = () => gl
    }
  })
  const fire = (type, event) => {
    listeners.filter(([name]) => name === type).forEach(([, fn]) => fn(event))
  }
  const canvas = () => dom.all(node => node.nodeName === 'CANVAS')[0]
  return { dom, frames, fire, intersect, canvas }
}

let active

const mounted = async options => {
  await active?.unmount()
  sessions.length = 0
  const handle = await mountSilk(options)
  active = handle.dom
  return handle
}

const renders = () => sessions.at(-1).renders

afterEach(async () => {
  await active?.unmount()
  active = undefined
  sessions.length = 0
  control.fail = false
  vi.unstubAllGlobals()
})

describe('silk frame loop', () => {
  test('no context, no container, or no renderer never starts a frame', async () => {
    await mounted({ element: <Silk />, gl: null })
    expect(sessions).toHaveLength(0)
    await mounted({ element: <Bare attachContainer={false} /> })
    expect(sessions).toHaveLength(0)
    control.fail = true
    const failed = await mounted({ element: <Silk /> })
    expect(sessions).toHaveLength(0)
    expect(failed.frames).toHaveLength(0)
  })

  test('the intro starts at zero unless it is off or motion is reduced', async () => {
    await mounted({ element: <Silk intro /> })
    expect(sessions[0].state.intro).toBe(0)
    await mounted({ element: <Silk intro={false} /> })
    expect(sessions[0].state.intro).toBe(1)
    await mounted({ element: <Silk intro />, reduced: true })
    expect(sessions[0].state.intro).toBe(1)
  })

  test('a hidden page and a queued frame do not schedule another draw', async () => {
    const hidden = await mounted({ element: <Silk />, hidden: true })
    expect(hidden.frames).toHaveLength(0)

    const shown = await mounted({ element: <Silk /> })
    expect(shown.frames).toHaveLength(1)
    expect(renders()).toBe(1)
    shown.dom.document.hidden = true
    shown.frames[0](1000)
    expect(renders()).toBe(1)
  })

  test('a pointer move does not wake the loop when motion is reduced or the pointer is ignored', async () => {
    const settle = handle => {
      handle.dom.document.hidden = true
      handle.frames.at(-1)(1000)
      handle.dom.document.hidden = false
      return handle.frames.length
    }
    const move = handle =>
      handle.fire('pointermove', {
        clientX: 10,
        clientY: 10,
        pointerType: 'mouse'
      })

    const reduced = await mounted({ element: <Silk />, reduced: true })
    const reducedQueued = settle(reduced)
    move(reduced)
    expect(reduced.frames.length).toBe(reducedQueued)

    const still = await mounted({ element: <Silk mouseInteraction={false} /> })
    const stillQueued = settle(still)
    move(still)
    expect(still.frames.length).toBe(stillQueued)

    const live = await mounted({ element: <Silk /> })
    const liveQueued = settle(live)
    move(live)
    expect(live.frames.length).toBe(liveQueued + 1)
    expect(sessions.at(-1).pointer.inside).toBe(true)
    await live.dom.rerender(<Silk mouseInteraction={false} />)
    const paused = live.frames.length
    move(live)
    expect(live.frames.length).toBe(paused)
    expect(sessions.at(-1).pointer.inside).toBe(false)
  })

  test('a pointer move while a frame is queued does not queue another', async () => {
    const handle = await mounted({ element: <Silk /> })
    expect(handle.frames).toHaveLength(1)
    handle.fire('pointermove', {
      clientX: 10,
      clientY: 10,
      pointerType: 'mouse'
    })
    expect(handle.frames).toHaveLength(1)
  })

  test('the loop draws only while the canvas is on screen, and skips a frame that is too soon', async () => {
    const handle = await mounted({ element: <Silk /> })
    handle.intersect([{ isIntersecting: false }])
    handle.frames[0](1000)
    expect(renders()).toBe(1)
    const queued = handle.frames.length
    handle.intersect([{ isIntersecting: false }, { isIntersecting: true }])
    expect(handle.frames.length).toBe(queued + 1)
    handle.frames.at(-1)(2000)
    expect(renders()).toBe(2)
    handle.frames.at(-1)(2010)
    expect(renders()).toBe(2)
  })

  test('a click inside the canvas adds a ripple, capped at four', async () => {
    const handle = await mounted({ element: <Silk /> })
    const down = clientX =>
      handle.fire('pointerdown', { clientX, clientY: 10, pointerType: 'mouse' })
    down(10)
    expect(sessions[0].waves).toEqual([{ x: 0.1, y: 0.8, age: 0 }])
    down(400)
    expect(sessions[0].waves).toHaveLength(1)
    ;[11, 12, 13, 14].forEach(down)
    expect(sessions[0].waves).toHaveLength(4)
    expect(sessions[0].waves[0].x).toBeCloseTo(0.11)

    const quiet = await mounted({ element: <Silk clickRipple={false} /> })
    quiet.fire('pointerdown', {
      clientX: 10,
      clientY: 10,
      pointerType: 'mouse'
    })
    expect(sessions[0].waves).toHaveLength(0)

    const reduced = await mounted({ element: <Silk />, reduced: true })
    reduced.fire('pointerdown', {
      clientX: 10,
      clientY: 10,
      pointerType: 'mouse'
    })
    expect(sessions[0].waves).toHaveLength(0)

    const bare = await mounted({ element: <Silk /> })
    bare.fire('pointerdown', { clientX: 10, clientY: 10, pointerType: 'mouse' })
    expect(sessions[0].waves).toHaveLength(1)
  })

  test('a touch or pen release asks for another frame and a mouse release does not', async () => {
    const handle = await mounted({ element: <Silk /> })
    const settle = () => {
      handle.dom.document.hidden = true
      handle.frames.at(-1)(handle.frames.length * 1000)
      handle.dom.document.hidden = false
    }
    settle()
    const queued = handle.frames.length
    handle.fire('pointerup', { pointerType: 'mouse' })
    expect(handle.frames.length).toBe(queued)
    handle.fire('pointerup', { pointerType: 'touch' })
    expect(handle.frames.length).toBe(queued + 1)
    settle()
    const afterTouch = handle.frames.length
    handle.fire('pointercancel', { pointerType: 'pen' })
    expect(handle.frames.length).toBe(afterTouch + 1)
  })

  test('the drawing size caps pixel ratio and follows a ratio change', async () => {
    const wide = await mounted({ element: <Silk dpr={4} />, pixelRatio: 1 })
    expect(wide.canvas().width).toBe(200)
    const device = await mounted({ element: <Silk dpr={0} />, pixelRatio: 2 })
    expect(device.canvas().width).toBe(200)
    const fallback = await mounted({ element: <Silk />, pixelRatio: 0 })
    expect(fallback.canvas().width).toBe(100)
    const resized = await mounted({ element: <Silk dpr={1} />, pixelRatio: 1 })
    expect(resized.canvas().width).toBe(100)
    await resized.dom.rerender(<Silk dpr={4} />)
    expect(resized.canvas().width).toBe(200)
  })

  test('a disconnected canvas loses its context and a connected one keeps it', async () => {
    const lose = vi.fn()
    const gl = { getExtension: vi.fn(() => ({ loseContext: lose })) }
    const kept = await mounted({ element: <Silk />, gl })
    await active.unmount()
    active = undefined
    expect(gl.getExtension).not.toHaveBeenCalled()

    const dropped = await mounted({ element: <Silk />, gl })
    dropped.canvas().isConnected = false
    await active.unmount()
    active = undefined
    expect(gl.getExtension).toHaveBeenCalledWith('WEBGL_lose_context')
    expect(lose).toHaveBeenCalled()
    expect(kept.frames).toHaveLength(1)
  })
})
