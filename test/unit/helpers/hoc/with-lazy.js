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
