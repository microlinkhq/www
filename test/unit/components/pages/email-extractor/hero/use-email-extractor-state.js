import { act, createElement } from 'react'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'

import { trackEvent } from 'helpers/gtag'
import { useEmailExtractorState } from '../../../../../../src/components/pages/email-extractor/hero/use-email-extractor-state'
import { createHeadlessRoot } from '../../../../../utils/headless-root'

vi.mock('components/hook/use-query-state', () => ({
  useQueryState: () => [globalThis.__query, globalThis.__setQuery]
}))
vi.mock('helpers/gtag', () => ({ trackEvent: vi.fn() }))
vi.mock('helpers/microlink', () => ({
  default: { request: (...args) => globalThis.__request(...args) }
}))

const PAGE = 'https://example.com/contact'
const SECRET_TEXT = 'Jane, jane@example.com, (617) 253-1000'

let root
let view
let popstate
let location

const Probe = () => {
  view = useEmailExtractorState()
  return null
}

const run = fn => act(async () => fn())
const submit = { preventDefault () {} }

const mount = async query => {
  globalThis.__query = query
  location = { search: '' }
  root = createHeadlessRoot({
    window: {
      location,
      addEventListener: (type, listener) => {
        if (type === 'popstate') popstate = listener
      },
      removeEventListener () {}
    }
  })
  await run(() => root.render(createElement(Probe)))
}

const paste = async text => {
  await run(() => view.handleInput('text'))
  await run(() => view.pasted.handleChange({ target: { value: text } }))
  await run(() => view.pasted.handleSubmit(submit))
  await vi.waitFor(() => expect(view.pasted.isLoading).toBe(false))
}

beforeEach(async () => {
  vi.stubGlobal(
    '__request',
    vi.fn(async () => ({ data: { emails: ['a@example.com'], phones: null } }))
  )
  vi.stubGlobal('__query', {})
  vi.stubGlobal('__setQuery', vi.fn())
  await mount({})
})

afterEach(async () => {
  await run(() => root.unmount())
  vi.unstubAllGlobals()
  vi.clearAllMocks()
})

test('a shared link opens its page with its countries', async () => {
  await run(() => root.unmount())
  await mount({ url: PAGE, country: 'es,US,nope' })
  expect(view.countries).toEqual(['ES', 'US'])
  expect(globalThis.__request.mock.calls[0][0]).toBe(PAGE)
  expect(view.page.result).toMatchObject({
    emails: ['a@example.com'],
    countries: ['ES', 'US']
  })
})

test('pasted text stays in the browser', async () => {
  await paste(SECRET_TEXT)
  expect(view.pasted.result).toEqual({
    emails: ['jane@example.com'],
    phones: [],
    countries: []
  })
  expect(globalThis.__request).not.toHaveBeenCalled()
  const reported = JSON.stringify([
    trackEvent.mock.calls,
    globalThis.__setQuery.mock.calls
  ])
  expect(reported).not.toMatch(/jane|617/i)
  expect(trackEvent).toHaveBeenCalledWith('email extractor read text')
})

test('choosing a country reads the pasted text again', async () => {
  await paste(SECRET_TEXT)
  await run(() => view.handleCountries(['US']))
  await vi.waitFor(() =>
    expect(view.pasted.result.phones).toEqual(['+16172531000'])
  )
  expect(globalThis.__setQuery).toHaveBeenLastCalledWith(
    { input: 'text', country: 'US' },
    { replace: true }
  )
})

test('an empty text is refused', async () => {
  await paste('  \n')
  expect(view.pasted.inputError).toBeTruthy()
  expect(view.pasted.result).toBeNull()
})

test('choosing a country does not spend a request until Extract', async () => {
  await run(() => view.page.handleExample(PAGE))
  await run(() => view.handleCountries(['US']))
  expect(globalThis.__request).toHaveBeenCalledTimes(1)
  await run(() => view.page.handleSubmit(submit))
  expect(globalThis.__request).toHaveBeenCalledTimes(2)
  await run(() => view.page.handleSubmit(submit))
  expect(globalThis.__request).toHaveBeenCalledTimes(2)
})

test('each input keeps its own result', async () => {
  await run(() => view.page.handleExample(PAGE))
  await paste(SECRET_TEXT)
  await run(() => view.handleInput('page'))
  expect(view.page.result.emails).toEqual(['a@example.com'])
  expect(globalThis.__setQuery).toHaveBeenLastCalledWith(
    { url: PAGE },
    { replace: true }
  )
})

test('a failed page can be tried again', async () => {
  globalThis.__request.mockRejectedValueOnce(new Error('down'))
  await run(() => view.page.handleExample(PAGE))
  expect(view.page.error).toBeTruthy()
  await run(() => view.page.retry())
  expect(view.page.result.emails).toEqual(['a@example.com'])
})

test('going back restores the input, the page and the countries', async () => {
  await paste(SECRET_TEXT)
  location.search = `?url=${encodeURIComponent(PAGE)}&country=GB`
  await run(() => popstate())
  expect(view.input).toBe('page')
  expect(view.countries).toEqual(['GB'])
  expect(view.page.inputUrl).toBe(PAGE)
  expect(globalThis.__request).toHaveBeenCalledTimes(1)
})
