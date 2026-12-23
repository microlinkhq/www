import { act, createElement } from 'react'
import { vi } from 'vitest'

import { mountInFakeDom } from './fake-dom'

const storedItems = new Map()

export const storage = {
  getItem: key => storedItems.get(key) ?? null,
  setItem: (key, value) => storedItems.set(key, String(value)),
  clear: () => storedItems.clear(),
  read: key => JSON.parse(storedItems.get(key))
}

export const importLocalStorageHook = async importOriginal => {
  const previous = globalThis.window
  globalThis.window = { localStorage: storage }
  try {
    return await importOriginal()
  } finally {
    if (previous === undefined) delete globalThis.window
    else globalThis.window = previous
  }
}

class LoadedImage {
  width = 400
  height = 300

  get src () {
    return this.source
  }

  set src (url) {
    this.source = url
    queueMicrotask(() => this.onload())
  }
}

const drawableCanvas = node => {
  if (node.nodeName !== 'CANVAS') return
  node.getContext = () => ({ drawImage () {} })
  node.toDataURL = (type, quality) =>
    `${type};${node.width}x${node.height};q=${quality}`
}

export const deferred = () => {
  const settle = {}
  const promise = new Promise((resolve, reject) =>
    Object.assign(settle, { resolve, reject })
  )
  return { promise, ...settle }
}

export const mountToolPage = async (Page, window = {}, enhance = () => {}) => {
  vi.stubGlobal(
    'ResizeObserver',
    class {
      observe () {}
      disconnect () {}
    }
  )
  const page = await mountInFakeDom(createElement(Page), {
    window: {
      Image: LoadedImage,
      getComputedStyle: () => ({ 'font-size': '16px' }),
      location: { search: '', pathname: '/' },
      localStorage: storage,
      ...window
    },
    enhance: node => {
      drawableCanvas(node)
      enhance(node)
    }
  })
  const button = text =>
    page.all(
      node => node.nodeName === 'BUTTON' && node.textContent.includes(text)
    )[0]
  const byId = id => page.all(node => node.attributes.id === id)[0]
  const fire = (node, handler, event) =>
    act(async () =>
      page.props(node)[handler]({
        target: node,
        stopPropagation () {},
        preventDefault () {},
        ...event
      })
    )
  return { ...page, button, byId, fire }
}
