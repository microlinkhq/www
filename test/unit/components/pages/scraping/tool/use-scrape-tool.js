import { act, createElement } from 'react'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'

import { trackEvent } from 'helpers/gtag'
import { KINDS } from 'helpers/scrape-page'
import { EXAMPLE_RESULT } from '../../../../../../src/components/pages/scraping/tool/example'
import { useScrapeTool } from '../../../../../../src/components/pages/scraping/tool/use-scrape-tool'
import { createHeadlessRoot } from '../../../../../utils/headless-root'

vi.mock('components/hook/use-query-state', async () => {
  const { useState } = await import('react')
  return {
    useQueryState: () => {
      const [query, setQuery] = useState(globalThis.__query)
      const set = (next, options) => {
        globalThis.__setQuery(next, options)
        setQuery(options?.replace ? next : { ...query, ...next })
      }
      return [query, set]
    }
  }
})
vi.mock('helpers/in-place-navigation', () => ({ navigateInPlace: vi.fn() }))
vi.mock('helpers/gtag', () => ({ trackEvent: vi.fn() }))
vi.mock('helpers/microlink', () => ({
  default: { request: (...args) => globalThis.__request(...args) }
}))

const PAGE = 'https://example.com/contact'

let root
let view
let popstate
let location

const Probe = () => {
  view = useScrapeTool()
  return null
}
const run = fn => act(async () => fn())
const submit = () => run(() => view.handleSubmit({ preventDefault () {} }))
const open = async url => {
  await run(() => view.handleChange({ target: { value: url } }))
  await submit()
}
const mount = async query => {
  vi.stubGlobal('__query', query)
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

beforeEach(() => {
  vi.stubGlobal(
    '__request',
    vi.fn(async () => ({ data: { emails: ['a@example.com'] } }))
  )
  vi.stubGlobal('__setQuery', vi.fn())
})

afterEach(async () => {
  await run(() => root.unmount())
  vi.unstubAllGlobals()
  vi.clearAllMocks()
})

test('starts with an example and no request', async () => {
  await mount({})
  expect(view.showsExample).toBe(true)
  expect(view.result).toBe(EXAMPLE_RESULT)
  expect(view.inputUrl).toBe(EXAMPLE_RESULT.pageUrl)
  for (const kind of KINDS.filter(kind => kind !== 'metadata')) {
    expect(view.result[kind].length).toBeGreaterThan(0)
  }
  await run(() => view.handleKind('links'))
  expect(globalThis.__request).not.toHaveBeenCalled()
})

test('changing the choices after a result makes no request', async () => {
  await mount({})
  await open(PAGE)
  expect(globalThis.__request).toHaveBeenCalledTimes(1)
  const { result } = view
  await run(() => view.handleKind('emails'))
  await run(() => view.handleKind('links'))
  await run(() => view.handleKind('emails'))
  expect(view.kinds).toEqual(['emails', 'phones', 'images', 'metadata'])
  expect(view.result).toBe(result)
  await submit()
  expect(globalThis.__request).toHaveBeenCalledTimes(1)
})

test('a page is read with every kind, whatever is chosen', async () => {
  await mount({ get: 'links' })
  expect(view.kinds).toEqual(['links'])
  await open(PAGE)
  const [, query] = globalThis.__request.mock.calls[0]
  expect(Object.keys(query.data)).toEqual([
    'emails',
    'phones',
    'links',
    'images'
  ])
})

test('an address with a link fills the field and waits', async () => {
  await mount({ url: PAGE, country: 'ES' })
  expect(view.inputUrl).toBe(PAGE)
  expect(view.waitingUrl).toBe(PAGE)
  expect(view.result).toBeNull()
  expect(view.request).toEqual({ url: PAGE, countries: ['ES'] })
  expect(globalThis.__request).not.toHaveBeenCalled()
  await submit()
  expect(view.waitingUrl).toBe('')
  expect(view.result.emails).toEqual(['a@example.com'])
})

test('another country is used at the next extract, not before', async () => {
  await mount({})
  await open(PAGE)
  await run(() => view.handleCountries(['US']))
  expect(view.request.countries).toEqual([])
  expect(globalThis.__request).toHaveBeenCalledTimes(1)
  await submit()
  expect(globalThis.__request).toHaveBeenCalledTimes(2)
  expect(view.request).toEqual({ url: PAGE, countries: ['US'] })
})

test('a page that fails replaces the example and can be tried again', async () => {
  await mount({})
  globalThis.__request.mockRejectedValueOnce(new Error('down'))
  await open(PAGE)
  expect(view.error).toBeTruthy()
  expect(view.result).toBeNull()
  await run(() => view.retry())
  expect(view.result.pageUrl).toBe(PAGE)
})

test('a link that is refused keeps the example', async () => {
  await mount({})
  await open('not a url')
  expect(view.inputError).toBeTruthy()
  expect(view.showsExample).toBe(true)
})

test('going back restores the choices and keeps the open page', async () => {
  await mount({})
  await open(PAGE)
  const { result } = view
  await run(() => view.handleKind('links'))
  location.search = `?url=${encodeURIComponent(PAGE)}`
  await run(() => popstate())
  expect(view.kinds).toEqual(KINDS)
  expect(view.result).toBe(result)
  location.search = ''
  await run(() => popstate())
  expect(view.showsExample).toBe(true)
  expect(globalThis.__request).toHaveBeenCalledTimes(1)
})

test('events never carry the link or what was found', async () => {
  await mount({})
  await open(PAGE)
  expect(trackEvent.mock.calls).toEqual([['scraping tool fetch']])
})

test('a link inside the page keeps the choices and the result', async () => {
  await mount({})
  await open(PAGE)
  await run(() => view.handleKind('links'))
  const { result, kinds } = view
  location.search = `?${new URLSearchParams(
    globalThis.__setQuery.mock.calls.at(-1)[0]
  )}`
  await run(() => view.handleChange({ target: { value: 'half typed' } }))
  await run(() => popstate())
  expect(view.inputUrl).toBe('half typed')
  expect(view.kinds).toEqual(kinds)
  expect(view.result).toBe(result)
  expect(globalThis.__request).toHaveBeenCalledTimes(1)
})
