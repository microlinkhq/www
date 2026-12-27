import { act, createElement } from 'react'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'

import {
  DEFAULT_URL,
  useSharingDebuggerState
} from '../../../../../../src/components/pages/sharing-debugger/hero/use-sharing-debugger-state'
import { createHeadlessRoot } from '../../../../../utils/headless-root'

vi.mock('components/hook/use-query-state', () => ({
  useQueryState: () => [{ url: 'stripe.com' }]
}))

let root
let view
let location
let popstate
let doFetch

const Probe = () => {
  view = useSharingDebuggerState()
  return null
}

const goTo = (pathname, search) =>
  act(async () => {
    Object.assign(location, { pathname, search })
    popstate()
  })

beforeEach(async () => {
  location = { pathname: '/tools/sharing-debugger', search: '' }
  doFetch = vi.fn()
  root = createHeadlessRoot({
    window: {
      location,
      addEventListener: (_, listener) => {
        popstate = listener
      },
      removeEventListener () {}
    }
  })
  await act(async () => root.render(createElement(Probe)))
  view.doFetchRef.current = doFetch
})

afterEach(async () => {
  await act(async () => root.unmount())
  vi.unstubAllGlobals()
})

test('going back opens the link of that moment, or the default one', async () => {
  await goTo(location.pathname, '?url=github.com')
  expect(view.currentAnalyzedUrl).toBe('github.com')
  await goTo(location.pathname, '')
  expect(view.currentAnalyzedUrl).toBe(DEFAULT_URL)
  expect(doFetch.mock.calls.map(([url]) => url)).toEqual([
    'https://github.com',
    DEFAULT_URL
  ])
})

test('leaving with Back requests nothing', async () => {
  await goTo('/tools/email-extractor', '?url=github.com')
  expect(doFetch).not.toHaveBeenCalled()
  expect(view.currentAnalyzedUrl).toBe('stripe.com')
})
