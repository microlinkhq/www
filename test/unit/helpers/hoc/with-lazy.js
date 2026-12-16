import React from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { expect, test, vi } from 'vitest'

const received = vi.hoisted(() => [])

vi.mock('../../../../src/components/elements/Placeholder/Placeholder', () => {
  const Placeholder = props => {
    received.push(props)
    return null
  }
  Placeholder.Empty = Placeholder
  return { default: Placeholder }
})

const { withLazy } = await import('../../../../src/helpers/hoc/with-lazy')

const LazyImage = withLazy(props => {
  received.push(props)
  return null
})

test('keeps its own error callback off whatever it renders', () => {
  for (const src of [
    'https://example.com/logo.png',
    'data:image/gif;base64,R0lGOD',
    undefined
  ]) {
    received.length = 0
    renderToStaticMarkup(<LazyImage src={src} onLazyError={() => {}} />)
    expect(received).toHaveLength(1)
    expect(received[0]).not.toHaveProperty('onLazyError')
  }
})

const deferredTag = () => {
  let settle
  const decoded = new Promise((resolve, reject) => {
    settle = { resolve, reject }
  })
  return { tag: { decode: () => decoded }, settle }
}

test('a superseded source reports neither its load nor its failure', async () => {
  const { decodeLatest } = await import('../../../../src/helpers/hoc/with-lazy')
  const onLoad = vi.fn()
  const onError = vi.fn()
  const failing = deferredTag()
  const loading = deferredTag()
  decodeLatest(failing.tag, { onLoad, onError })()
  decodeLatest(loading.tag, { onLoad, onError })()
  failing.settle.reject(new Error('404'))
  loading.settle.resolve()
  await new Promise(resolve => setTimeout(resolve))
  expect(onLoad).not.toHaveBeenCalled()
  expect(onError).not.toHaveBeenCalled()
})

test('the current source reports how its decode ended', async () => {
  const { decodeLatest } = await import('../../../../src/helpers/hoc/with-lazy')
  const onLoad = vi.fn()
  const onError = vi.fn()
  const failing = deferredTag()
  const loading = deferredTag()
  decodeLatest(failing.tag, { onLoad, onError })
  decodeLatest(loading.tag, { onLoad, onError })
  const error = new Error('404')
  failing.settle.reject(error)
  loading.settle.resolve()
  await new Promise(resolve => setTimeout(resolve))
  expect(onError).toHaveBeenCalledWith(error)
  expect(onLoad).toHaveBeenCalledTimes(1)
})
