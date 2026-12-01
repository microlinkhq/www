import { act, createElement } from 'react'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'

import { useConfirmationTimeout } from '../../../../../../../src/components/pages/screenshot/tool/bulk-tool/use-confirmation-timeout'
import { createHeadlessRoot } from '../../../../../../utils/headless-root'

let root
let setConfirmingDelete

const Probe = ({ confirmingDelete }) => {
  useConfirmationTimeout({ confirmingDelete, setConfirmingDelete })
  return null
}

const render = confirmingDelete =>
  act(async () => root.render(createElement(Probe, { confirmingDelete })))

beforeEach(() => {
  vi.useFakeTimers()
  setConfirmingDelete = vi.fn()
  root = createHeadlessRoot()
})

afterEach(async () => {
  await act(async () => root.unmount())
  vi.useRealTimers()
  vi.unstubAllGlobals()
})

test('cancels the confirmation after three seconds', async () => {
  await render(true)
  vi.advanceTimersByTime(2999)
  expect(setConfirmingDelete).not.toHaveBeenCalled()
  vi.advanceTimersByTime(1)
  expect(setConfirmingDelete.mock.calls).toEqual([[false]])
})

test('stops the timer when the confirmation ends first', async () => {
  await render(true)
  await render(false)
  vi.advanceTimersByTime(3000)
  expect(setConfirmingDelete).not.toHaveBeenCalled()
})
