import { act, createElement, useState } from 'react'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'

import { useAttractPulse } from '../../../../../../src/components/pages/markdown/hero/use-attract-pulse'
import { createHeadlessRoot } from '../../../../../utils/headless-root'

const BEFORE_PULSE_MS = 3199
const PULSE_MS = 5000

let root
let calls
let setHasInteracted

const setIsGlowing = value => calls.push(['glowing', value])
const setIsPulsing = value => calls.push(['pulsing', value])

const Probe = () => {
  const [hasInteracted, set] = useState(false)
  setHasInteracted = set
  useAttractPulse({ hasInteracted, setIsGlowing, setIsPulsing })
  return null
}

const wait = ms => act(async () => vi.advanceTimersByTimeAsync(ms))

beforeEach(async () => {
  vi.useFakeTimers()
  calls = []
  root = createHeadlessRoot()
  await act(async () => root.render(createElement(Probe)))
})

afterEach(async () => {
  await act(async () => root.unmount())
  vi.useRealTimers()
  vi.unstubAllGlobals()
})

test('glows and pulses after a pause, then stops pulsing', async () => {
  await wait(BEFORE_PULSE_MS)
  expect(calls).toEqual([])
  await wait(1)
  expect(calls).toEqual([
    ['glowing', true],
    ['pulsing', true]
  ])
  calls.length = 0
  await wait(PULSE_MS)
  expect(calls).toEqual([['pulsing', false]])
})

test('never starts once the visitor has done something', async () => {
  await act(async () => setHasInteracted(true))
  expect(vi.getTimerCount()).toBe(0)
})

test('stops its timers on unmount', async () => {
  await act(async () => root.unmount())
  expect(vi.getTimerCount()).toBe(0)
})
