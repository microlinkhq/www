import { afterEach, describe, expect, test, vi } from 'vitest'

import { subscribeToSize } from '../../../../../../src/components/pages/html-to-image/tool/use-element-size'

const original = globalThis.ResizeObserver

afterEach(() => {
  if (original) globalThis.ResizeObserver = original
  else delete globalThis.ResizeObserver
  vi.restoreAllMocks()
})

describe('subscribeToSize', () => {
  test('does nothing when ResizeObserver is missing', () => {
    const onSize = vi.fn()
    delete globalThis.ResizeObserver
    expect(subscribeToSize({}, onSize)).toEqual(expect.any(Function))
    expect(onSize).not.toHaveBeenCalled()
  })

  test('does not observe a missing element', () => {
    const observe = vi.fn()
    globalThis.ResizeObserver = class {
      observe = observe
    }
    subscribeToSize(null, vi.fn())
    expect(observe).not.toHaveBeenCalled()
  })

  test('reports the content box and disconnects on cleanup', () => {
    let notify
    const element = {}
    const disconnect = vi.fn()
    globalThis.ResizeObserver = class {
      constructor (callback) {
        notify = callback
      }

      observe (target) {
        expect(target).toBe(element)
      }

      disconnect = disconnect
    }
    const onSize = vi.fn()
    const stop = subscribeToSize(element, onSize)
    notify([{ contentRect: { width: 320, height: 180 } }])
    expect(onSize).toHaveBeenCalledWith({ width: 320, height: 180 })
    stop()
    expect(disconnect).toHaveBeenCalledTimes(1)
  })
})
