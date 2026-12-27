import { act, createElement } from 'react'
import { afterEach, expect, test, vi } from 'vitest'

import { useQueryLoad } from '../../../../src/components/hook/use-url-request'
import { createHeadlessRoot } from '../../../utils/headless-root'

vi.mock('components/hook/use-query-state', () => ({ useQueryState: vi.fn() }))

let root
let popstate

const listen = async props => {
  const Probe = () => {
    useQueryLoad({ onOpen: () => {}, ...props })
    return null
  }
  root = createHeadlessRoot({
    window: {
      location: { search: '' },
      addEventListener: (type, listener) => {
        popstate = listener
      },
      removeEventListener () {}
    }
  })
  await act(async () => root.render(createElement(Probe)))
}

afterEach(async () => {
  await act(async () => root.unmount())
  vi.unstubAllGlobals()
})

test('a caller without a query hears every history change, the empty page included', async () => {
  const onPopState = vi.fn()
  await listen({ onPopState })
  popstate()
  expect(onPopState).toHaveBeenCalledOnce()
})
