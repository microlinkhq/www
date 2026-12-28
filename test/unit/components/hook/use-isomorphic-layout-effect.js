import { useEffect, useLayoutEffect } from 'react'
import { afterEach, describe, expect, test, vi } from 'vitest'

const load = async () => {
  vi.resetModules()
  const [react, hook] = await Promise.all([
    import('react'),
    import('../../../../src/components/hook/use-isomorphic-layout-effect')
  ])
  return { react, effect: hook.useIsomorphicLayoutEffect }
}

afterEach(() => vi.unstubAllGlobals())

describe('useIsomorphicLayoutEffect', () => {
  test('is a passive effect on the server', async () => {
    const { react, effect } = await load()
    expect(effect).toBe(react.useEffect ?? useEffect)
  })

  test('is a layout effect in the browser', async () => {
    vi.stubGlobal('window', {})
    const { react, effect } = await load()
    expect(effect).toBe(react.useLayoutEffect ?? useLayoutEffect)
  })
})
