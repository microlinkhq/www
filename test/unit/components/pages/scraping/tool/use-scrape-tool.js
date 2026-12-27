import { act, createElement } from 'react'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'

import { trackEvent } from 'helpers/gtag'
import { navigateInPlace } from 'helpers/in-place-navigation'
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
const focusField = vi.fn()
const preventDefault = vi.fn()
const blur = vi.fn()
const submit = () =>
  run(() =>
    view.handleSubmit({
      preventDefault,
      currentTarget: { elements: { url: { focus: focusField } } }
    })
  )
const goTo = async search => {
  location.search = search
  await run(() => popstate())
}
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
  expect(view.inputError).toBe('')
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

test('the address keeps the open page, the choices and the countries', async () => {
  await mount({})
  await run(() => view.handleKind('metadata'))
  const withoutPage = { get: 'emails,phones,links,images' }
  expect(globalThis.__setQuery.mock.calls.at(-1)).toStrictEqual([
    withoutPage,
    { replace: true, navigate: false }
  ])
  expect(navigateInPlace.mock.calls.at(-1)).toStrictEqual([withoutPage])
  await open(PAGE)
  await run(() => view.handleCountries(['US', 'ES']))
  expect(navigateInPlace.mock.calls.at(-1)).toStrictEqual([
    { ...withoutPage, url: PAGE, country: 'US,ES' }
  ])
})

test('a page being read shows its own call, and no example', async () => {
  await mount({})
  let answer
  globalThis.__request.mockReturnValueOnce(
    new Promise(resolve => {
      answer = resolve
    })
  )
  await open('example.com/contact')
  expect(preventDefault).toHaveBeenCalledTimes(1)
  expect(view.isLoading).toBe(true)
  expect(view.showsExample).toBe(false)
  expect(view.result).toBeNull()
  expect(view.request).toEqual({ url: PAGE, countries: [] })
  await submit()
  expect(globalThis.__request).toHaveBeenCalledTimes(1)
  await run(() => answer({ data: {} }))
  expect(view.isLoading).toBe(false)
  expect(view.result.pageUrl).toBe(PAGE)
})

test('an answer that comes after going back is dropped', async () => {
  await mount({})
  let answer
  globalThis.__request.mockReturnValueOnce(
    new Promise(resolve => {
      answer = resolve
    })
  )
  await open(PAGE)
  await goTo('?get=links')
  await run(() => answer({ data: {} }))
  expect(view.showsExample).toBe(true)
  expect(view.isLoading).toBe(false)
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
  expect(focusField).toHaveBeenCalledTimes(1)
  await open(PAGE)
  expect(focusField).toHaveBeenCalledTimes(1)
})

test.each(['not a url', 'https://', 'https://a b', 'localhost'])(
  'an address with a link that cannot be opened says so and shows the example: %s',
  async url => {
    await mount({ url })
    expect(view.inputUrl).toBe(url)
    expect(view.inputError).toBeTruthy()
    expect(view.waitingUrl).toBe('')
    expect(view.showsExample).toBe(true)
    await run(() => view.handleKind('links'))
    expect(view.inputUrl).toBe(url)
    expect(view.inputError).toBeTruthy()
  }
)

test('an address with a link without its protocol waits for the full link', async () => {
  await mount({ url: 'example.com/contact' })
  expect(view.waitingUrl).toBe('https://example.com/contact')
  await run(() => view.handleKind('links'))
  expect(view.inputUrl).toBe('example.com/contact')
  expect(globalThis.__setQuery.mock.calls.at(-1)[0].url).toBe(
    'example.com/contact'
  )
})

test.each([
  [` ${PAGE} `, PAGE],
  ['  ', '']
])(
  'ignores the spaces around the link of an address: "%s"',
  async (url, waitingUrl) => {
    await mount({ url })
    expect(view.waitingUrl).toBe(waitingUrl)
    expect(view.inputError).toBe('')
    expect(view.inputUrl.trim()).toBe(waitingUrl || EXAMPLE_RESULT.pageUrl)
  }
)

test('an address with the example link shows it', async () => {
  await mount({ url: EXAMPLE_RESULT.pageUrl })
  expect(view.showsExample).toBe(true)
  expect(view.inputError).toBe('')
  expect(view.waitingUrl).toBe('')
})

test('Escape puts back the link of the example, the waiting page or the open page', async () => {
  const typeAndEscape = async () => {
    await run(() => view.handleChange({ target: { value: 'half typed' } }))
    await run(() => view.handleKeyDown({ key: 'a', target: { blur } }))
    expect(view.inputUrl).toBe('half typed')
    expect(blur).not.toHaveBeenCalled()
    await run(() => view.handleKeyDown({ key: 'Escape', target: { blur } }))
    expect(blur).toHaveBeenCalledTimes(1)
    blur.mockClear()
  }
  await mount({})
  await typeAndEscape()
  expect(view.inputUrl).toBe(EXAMPLE_RESULT.pageUrl)
  await goTo(`?url=${encodeURIComponent(PAGE)}`)
  await typeAndEscape()
  expect(view.inputUrl).toBe(PAGE)
  await submit()
  await typeAndEscape()
  expect(view.inputUrl).toBe(PAGE)
})

test('going back restores the choices and keeps the open page', async () => {
  await mount({})
  await open(PAGE)
  const { result } = view
  await run(() => view.handleKind('links'))
  await goTo(`?url=${encodeURIComponent(PAGE)}`)
  expect(view.kinds).toEqual(KINDS)
  expect(view.result).toBe(result)
  await goTo('')
  expect(view.showsExample).toBe(true)
  expect(view.inputUrl).toBe(EXAMPLE_RESULT.pageUrl)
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
