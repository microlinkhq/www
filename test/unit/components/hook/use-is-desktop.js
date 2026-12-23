import React, { act, createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { afterEach, describe, expect, test, vi } from 'vitest'

import { useIsDesktop } from '../../../../src/components/hook/use-is-desktop'
import { createHeadlessRoot } from '../../../utils/headless-root'

const Probe = () => <p>{String(useIsDesktop())}</p>

describe('useIsDesktop', () => {
  afterEach(() => vi.unstubAllGlobals())

  test('renders the mobile layout on the server', () => {
    expect(renderToStaticMarkup(<Probe />)).toBe('<p>false</p>')
  })

  test('follows the media query until it unmounts', async () => {
    const listeners = new Set()
    const media = {
      matches: true,
      addEventListener: (_, listener) => listeners.add(listener),
      removeEventListener: (_, listener) => listeners.delete(listener)
    }
    const values = []
    const root = createHeadlessRoot({ window: { matchMedia: () => media } })

    const Silent = () => {
      values.push(useIsDesktop())
      return null
    }
    await act(async () => root.render(createElement(Silent)))
    expect(values.at(-1)).toBe(true)

    await act(async () => {
      media.matches = false
      listeners.forEach(listener => listener())
    })
    expect(values.at(-1)).toBe(false)

    await act(async () => root.unmount())
    expect(listeners.size).toBe(0)
  })
})
