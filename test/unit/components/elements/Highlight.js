import React from 'react'
import { afterEach, describe, expect, test, vi } from 'vitest'

import Highlight from '../../../../src/components/elements/Highlight'
import { mountInFakeDom } from '../../../utils/fake-dom'

describe('Highlight', () => {
  afterEach(() => {
    vi.useRealTimers()
    vi.unstubAllGlobals()
  })

  test('clears its timer when it unmounts while highlighted', async () => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] })
    const page = await mountInFakeDom(<Highlight>2K</Highlight>)

    await page.rerender(<Highlight>10K</Highlight>)
    expect(vi.getTimerCount()).toBe(1)

    await page.unmount()
    expect(vi.getTimerCount()).toBe(0)
  })
})
