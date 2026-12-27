import { navigate } from 'gatsby'
import { afterEach, expect, test, vi } from 'vitest'

import {
  navigateInPlace,
  shouldUpdateScroll
} from '../../../src/helpers/in-place-navigation'

vi.mock('gatsby', () => ({ navigate: vi.fn() }))

const PATH = '/tools/email-extractor'

afterEach(() => {
  vi.unstubAllGlobals()
  vi.clearAllMocks()
})

const scrollsAfter = (to, from) => {
  const [, options] = navigate.mock.calls.at(-1) ?? []
  return shouldUpdateScroll({
    prevRouterProps: from && { location: { pathname: from } },
    routerProps: { location: { pathname: to, state: options?.state } }
  })
}

test.each([
  [{ country: 'ES,US' }, `${PATH}?country=ES%2CUS`],
  [{}, PATH]
])('%o opens %s', (query, url) => {
  vi.stubGlobal('window', { location: { pathname: PATH } })
  navigateInPlace(query)
  expect(navigate.mock.calls[0][0]).toBe(url)
})

test('a change in place leaves the page where it is', () => {
  vi.stubGlobal('window', { location: { pathname: PATH } })
  navigateInPlace({ country: 'ES' })
  expect(scrollsAfter(PATH, PATH)).toBe(false)
  expect(scrollsAfter(PATH, '/pricing')).toBe(true)
  expect(scrollsAfter(PATH)).toBe(true)
})

test('any other navigation scrolls', () => {
  expect(scrollsAfter(PATH, PATH)).toBe(true)
})
