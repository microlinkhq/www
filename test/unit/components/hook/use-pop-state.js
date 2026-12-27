import { act, createElement } from 'react'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'

import { usePopState } from '../../../../src/components/hook/use-pop-state'
import { createHeadlessRoot } from '../../../utils/headless-root'

const PATH = '/tools/email-extractor'

let root
let location
let listeners
let onPopState

const Probe = ({ handler }) => {
  usePopState(handler)
  return null
}

const render = handler =>
  act(async () => root.render(createElement(Probe, { handler })))

const goTo = (pathname, search = '') => {
  Object.assign(location, { pathname, search })
  for (const listener of listeners) listener()
}

beforeEach(async () => {
  location = { pathname: PATH, search: '' }
  listeners = new Set()
  onPopState = vi.fn()
  root = createHeadlessRoot({
    window: {
      location,
      addEventListener: (_, listener) => listeners.add(listener),
      removeEventListener: (_, listener) => listeners.delete(listener)
    }
  })
  await render(onPopState)
})

afterEach(async () => {
  await act(async () => root.unmount())
  vi.unstubAllGlobals()
})

test('hands over the query of its own page', () => {
  goTo(PATH, '?url=example.com')
  expect(onPopState).toHaveBeenCalledTimes(1)
  expect(onPopState.mock.calls[0][0].get('url')).toBe('example.com')
})

test('ignores another page, also when rendered again while leaving', async () => {
  const nextPath = '/tools/phone-number-extractor'
  goTo(nextPath, '?url=a.com')
  const nextHandler = vi.fn()
  await render(nextHandler)
  goTo(nextPath, '?url=b.com')
  expect(onPopState).not.toHaveBeenCalled()
  expect(nextHandler).not.toHaveBeenCalled()
})

test('stops listening when it is gone', async () => {
  await act(async () => root.unmount())
  expect(listeners.size).toBe(0)
})
