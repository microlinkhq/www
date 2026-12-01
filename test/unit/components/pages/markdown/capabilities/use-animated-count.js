import { act, createElement, useState } from 'react'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'

import { useAnimatedCount } from '../../../../../../src/components/pages/markdown/capabilities/use-animated-count'
import { createHeadlessRoot } from '../../../../../utils/headless-root'

const START = 100
const NEXT = 200

let root
let shown
let setTarget

const Probe = () => {
  const [target, set] = useState(START)
  setTarget = set
  shown = useAnimatedCount(target)
  return null
}

beforeEach(async () => {
  vi.useFakeTimers()
  root = createHeadlessRoot()
  await act(async () => root.render(createElement(Probe)))
})

afterEach(async () => {
  await act(async () => root.unmount())
  vi.useRealTimers()
  vi.unstubAllGlobals()
})

test('an unchanged count is shown at once and does not keep ticking', () => {
  expect(shown).toBe(START)
  expect(vi.getTimerCount()).toBe(0)
})

test('a different count keeps moving from the one on screen', async () => {
  await act(async () => setTarget(NEXT))
  expect(shown).toBe(START)
  expect(vi.getTimerCount()).toBeGreaterThan(0)
})
