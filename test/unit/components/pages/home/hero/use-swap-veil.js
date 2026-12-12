import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'

import {
  VEIL_HOLD_MS,
  VEIL_IN_MS,
  runVeiledSwap
} from '../../../../../../src/components/pages/home/hero/use-swap-veil'

describe('veiled swap between typed prompts', () => {
  beforeEach(() => vi.useFakeTimers())
  afterEach(() => vi.useRealTimers())

  test('blurs first, swaps the result under the blur, then reveals it', () => {
    const veil = []
    const swap = vi.fn()
    runVeiledSwap(value => veil.push(value), swap)

    expect(veil).toEqual([true])
    expect(swap).not.toHaveBeenCalled()

    vi.advanceTimersByTime(VEIL_IN_MS)
    expect(swap).toHaveBeenCalledTimes(1)
    expect(veil).toEqual([true])

    vi.advanceTimersByTime(VEIL_HOLD_MS)
    expect(veil).toEqual([true, false])
  })

  test('cancelling drops the pending swap and reveal', () => {
    const veil = []
    const swap = vi.fn()
    const cancel = runVeiledSwap(value => veil.push(value), swap)

    cancel()
    vi.advanceTimersByTime(VEIL_IN_MS + VEIL_HOLD_MS)
    expect(swap).not.toHaveBeenCalled()
    expect(veil).toEqual([true])
  })
})
