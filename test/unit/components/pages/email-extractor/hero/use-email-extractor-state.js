import { act, createElement } from 'react'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'

import { trackEvent } from 'helpers/gtag'
import { navigateInPlace } from 'helpers/in-place-navigation'
import { useEmailExtractorState } from '../../../../../../src/components/pages/email-extractor/hero/use-email-extractor-state'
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
const focus = { url: vi.fn(), text: vi.fn() }
const submit = {
  preventDefault () {},
  currentTarget: {
    elements: { url: { focus: focus.url }, text: { focus: focus.text } }
  }
}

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

const typeText = text =>
  run(() => view.pasted.handleChange({ target: { value: text } }))

const goTo = search => {
  location.search = search
  return run(() => popstate())
}

const paste = async text => {
  await run(() => view.handleInput('text'))
  await typeText(text)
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
    { replace: true, navigate: false }
  )
  expect(navigateInPlace.mock.calls).toEqual([
    [{ input: 'text', country: 'US' }]
  ])
})

test('a country chosen while the text is being read is used', async () => {
  await run(() => view.handleInput('text'))
  await typeText(SECRET_TEXT)
  await act(async () => {
    view.pasted.handleSubmit(submit)
    view.handleCountries(['US'])
  })
  await vi.waitFor(() => expect(view.pasted.isLoading).toBe(false))
  expect(view.pasted.result).toMatchObject({
    phones: ['+16172531000'],
    countries: ['US']
  })
})

test('choosing a country reads only the text that was submitted', async () => {
  await run(() => view.handleInput('text'))
  await typeText(SECRET_TEXT)
  await run(() => view.handleCountries(['GB']))
  expect(view.pasted.isLoading).toBe(false)
  expect(view.pasted.result).toBeNull()
  expect(view.pasted.inputError).toBe('')
  await paste(SECRET_TEXT)
  await typeText('')
  await run(() => view.handleCountries(['US']))
  await vi.waitFor(() =>
    expect(view.pasted.result.phones).toEqual(['+16172531000'])
  )
  expect(view.pasted.inputError).toBe('')
})

test('an empty text is refused', async () => {
  await paste('  \n')
  expect(view.pasted.inputError).toBeTruthy()
  expect(view.pasted.result).toBeNull()
  expect(focus.text).toHaveBeenCalledTimes(1)
})

test.each(['', 'not a url'])('a link like "%s" is refused', async url => {
  await run(() => view.page.handleChange({ target: { value: url } }))
  await run(() => view.page.handleSubmit(submit))
  expect(view.page.inputError).toBeTruthy()
  expect(focus.url).toHaveBeenCalledTimes(1)
  expect(globalThis.__request).not.toHaveBeenCalled()
})

test('only a refused input takes the focus back', async () => {
  await run(() => view.page.handleChange({ target: { value: PAGE } }))
  await run(() => view.page.handleSubmit(submit))
  await paste(SECRET_TEXT)
  expect(focus.url).not.toHaveBeenCalled()
  expect(focus.text).not.toHaveBeenCalled()
})

test('only the last text submitted is shown', async () => {
  await run(() => view.handleInput('text'))
  await typeText('first@example.com')
  const submitFirst = view.pasted.handleSubmit
  await typeText('last@example.com')
  await act(async () => {
    submitFirst(submit)
    view.pasted.handleSubmit(submit)
  })
  await vi.waitFor(() => expect(view.pasted.isLoading).toBe(false))
  expect(view.pasted.result.emails).toEqual(['last@example.com'])
})

test('submitting an open page again clears a refused link', async () => {
  await run(() => view.page.handleExample(PAGE))
  await run(() => view.page.handleChange({ target: { value: 'not a url' } }))
  await run(() => view.page.handleSubmit(submit))
  await run(() => view.page.handleExample(PAGE))
  expect(view.page.inputError).toBe('')
  expect(view.page.inputUrl).toBe(PAGE)
  expect(globalThis.__request).toHaveBeenCalledTimes(1)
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
  await goTo(`?url=${encodeURIComponent(PAGE)}&country=GB`)
  expect(view.input).toBe('page')
  expect(view.countries).toEqual(['GB'])
  expect(view.page.inputUrl).toBe(PAGE)
  expect(globalThis.__request).toHaveBeenCalledTimes(1)
  await vi.waitFor(() => expect(view.pasted.result.countries).toEqual(['GB']))
})

test('a shared text link opens the text and requests nothing', async () => {
  await run(() => root.unmount())
  await mount({ input: 'text', url: PAGE, country: 'US' })
  expect(view.input).toBe('text')
  expect(view.countries).toEqual(['US'])
  expect(globalThis.__request).not.toHaveBeenCalled()
})

test('going back to the text reads it with the countries of that moment', async () => {
  await run(() => view.page.handleExample(PAGE))
  await paste(SECRET_TEXT)
  await run(() => view.handleCountries(['US']))
  await vi.waitFor(() =>
    expect(view.pasted.result.phones).toEqual(['+16172531000'])
  )
  await goTo('?input=text')
  await vi.waitFor(() => expect(view.pasted.result.phones).toEqual([]))
  expect(view.input).toBe('text')
  expect(view.countries).toEqual([])
  expect(view.page.result.emails).toEqual(['a@example.com'])
})

test('going back to an open page keeps its result and its link', async () => {
  await run(() => view.page.handleExample(PAGE))
  await run(() => view.handleInput('text'))
  expect(globalThis.__setQuery).toHaveBeenLastCalledWith(
    { input: 'text' },
    { replace: true }
  )
  await goTo(`?url=${encodeURIComponent(PAGE)}`)
  expect(globalThis.__setQuery).toHaveBeenLastCalledWith(
    { url: PAGE },
    { replace: true, navigate: false }
  )
  expect(view.input).toBe('page')
  expect(view.page.inputUrl).toBe(PAGE)
  expect(view.page.result.emails).toEqual(['a@example.com'])
  expect(globalThis.__request).toHaveBeenCalledTimes(1)
})

test('leaving the field with the open link clears its message', async () => {
  await run(() => view.handleCountries(['US']))
  await run(() => view.page.handleExample(PAGE))
  await run(() => view.page.handleChange({ target: { value: '' } }))
  await run(() => view.page.handleSubmit(submit))
  const leave = () =>
    run(() => view.page.handleBlur({ target: { value: PAGE } }))
  await leave()
  expect(view.page.inputError).not.toBe('')
  await leave()
  expect(view.page.inputError).toBe('')
})
