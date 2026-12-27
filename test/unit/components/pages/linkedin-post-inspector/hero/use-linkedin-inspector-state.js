import { act, createElement } from 'react'
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'

import { trackEvent } from 'helpers/gtag'
import {
  EMPTY_INPUT,
  FETCH_FAILED,
  INSPECT_EVENT,
  INVALID_INPUT,
  useLinkedInInspectorState
} from '../../../../../../src/components/pages/linkedin-post-inspector/hero/use-linkedin-inspector-state'
import { createHeadlessRoot } from '../../../../../utils/headless-root'

vi.mock('components/hook/use-query-state', () => ({
  useQueryState: () => [globalThis.__query.value, globalThis.__query.set]
}))

vi.mock('helpers/linkedin-post-inspector', async importOriginal => ({
  ...(await importOriginal()),
  inspectLink: url => globalThis.__inspect(url)
}))

vi.mock('helpers/gtag', () => ({ trackEvent: vi.fn() }))

const PAGE = { ogTitle: 'Stripe' }

describe('useLinkedInInspectorState', () => {
  let root
  let view
  let requests
  let popstate
  let location
  let focus

  const Probe = () => {
    view = useLinkedInInspectorState()
    return null
  }

  const mount = () => act(async () => root.render(createElement(Probe)))
  const run = fn => act(async () => fn())
  const settle = (index, how, value) =>
    act(async () => requests[index][how](value))
  const submit = async value => {
    await run(() => view.handleChange({ target: { value } }))
    await run(() =>
      view.handleSubmit({
        preventDefault () {},
        currentTarget: { elements: { url: { focus } } }
      })
    )
  }

  beforeEach(() => {
    requests = []
    focus = vi.fn()
    location = { search: '' }
    globalThis.__query = {
      value: {},
      set: vi.fn((next, { replace = false } = {}) => {
        const { value } = globalThis.__query
        globalThis.__query.value = replace ? next : { ...value, ...next }
      })
    }
    vi.stubGlobal(
      '__inspect',
      url =>
        new Promise((resolve, reject) =>
          requests.push({ url, resolve, reject })
        )
    )
    root = createHeadlessRoot({
      window: {
        location,
        addEventListener: (type, listener) => {
          if (type === 'popstate') popstate = listener
        },
        removeEventListener () {}
      }
    })
  })

  afterEach(async () => {
    await act(async () => root.unmount())
    vi.unstubAllGlobals()
    vi.clearAllMocks()
    delete globalThis.__query
  })

  test('starts empty without a url in the query', async () => {
    await mount()
    expect(view.inputUrl).toBe('')
    expect(view.isLoading).toBe(false)
    expect(requests).toHaveLength(0)
  })

  test('asks for a link when the field is empty and focuses it', async () => {
    await mount()
    await submit('   ')
    expect(view.inputError).toBe(EMPTY_INPUT)
    expect(focus).toHaveBeenCalledOnce()
    expect(requests).toHaveLength(0)
  })

  test('rejects text that is not a url and focuses the field', async () => {
    await mount()
    await submit('not a url')
    expect(view.inputError).toBe(INVALID_INPUT)
    expect(focus).toHaveBeenCalledOnce()
    expect(requests).toHaveLength(0)
  })

  test('reads the tags and records the typed url', async () => {
    await mount()
    await submit('  stripe.com ')

    expect(requests.map(({ url }) => url)).toEqual(['https://stripe.com'])
    expect(globalThis.__query.set).toHaveBeenCalledWith({ url: 'stripe.com' })
    expect(view.isLoading).toBe(true)
    expect(focus).not.toHaveBeenCalled()
    expect(trackEvent).toHaveBeenCalledWith(INSPECT_EVENT)

    await settle(0, 'resolve', PAGE)
    expect(view.result).toBe(PAGE)
    expect(view.currentUrl).toBe('stripe.com')
    expect(view.isLoading).toBe(false)
  })

  test('inspects the same url again', async () => {
    await mount()
    await submit('stripe.com')
    await settle(0, 'resolve', PAGE)
    await submit('stripe.com')
    expect(requests).toHaveLength(2)
  })

  test('shows a fetch failure as an error', async () => {
    await mount()
    await submit('stripe.com')
    await settle(0, 'reject', new Error('boom'))
    expect(view.result).toBe(null)
    expect(view.error.message).toBe('boom')
    expect(view.isLoading).toBe(false)
  })

  test('uses the fallback message for a failure without one', async () => {
    await mount()
    await submit('stripe.com')
    await settle(0, 'reject', {})
    expect(view.error.message).toBe(FETCH_FAILED)
  })

  test('a superseded request never touches the newer one', async () => {
    await mount()
    await submit('stripe.com')
    await submit('ogp.me')
    await settle(0, 'resolve', PAGE)
    expect(view.isLoading).toBe(true)
    expect(view.result).toBe(null)
    await settle(1, 'resolve', { ogTitle: 'Open Graph' })
    expect(view.result).toEqual({ ogTitle: 'Open Graph' })
    expect(view.isLoading).toBe(false)
  })

  test('retries the current link', async () => {
    await mount()
    await submit('stripe.com')
    await settle(0, 'reject', new Error('boom'))
    await run(() => {
      view.retry()
    })
    expect(requests.map(({ url }) => url)).toEqual([
      'https://stripe.com',
      'https://stripe.com'
    ])
  })

  test('loads the url from the query once, without rewriting it', async () => {
    globalThis.__query.value = { url: 'stripe.com' }
    await mount()
    expect(view.inputUrl).toBe('stripe.com')
    expect(requests.map(({ url }) => url)).toEqual(['https://stripe.com'])
    expect(globalThis.__query.set).not.toHaveBeenCalled()
  })

  test('keeps an invalid url from the query in the field', async () => {
    globalThis.__query.value = { url: 'nope' }
    await mount()
    expect(view.inputUrl).toBe('nope')
    expect(view.inputError).toBe(INVALID_INPUT)
    expect(requests).toHaveLength(0)
  })

  test('an example fetches and records its url', async () => {
    await mount()
    await run(() => view.handleExample('https://ogp.me'))
    expect(requests.map(({ url }) => url)).toEqual(['https://ogp.me'])
    expect(globalThis.__query.set).toHaveBeenCalledWith({
      url: 'https://ogp.me'
    })
    expect(trackEvent).toHaveBeenCalledWith(INSPECT_EVENT)
  })

  test('going back to a url loads it without navigating', async () => {
    await mount()
    location.search = '?url=ogp.me'
    await run(() => popstate())
    expect(globalThis.__query.set).toHaveBeenCalledWith(
      { url: 'ogp.me' },
      { replace: true, navigate: false }
    )
    expect(requests.map(({ url }) => url)).toEqual(['https://ogp.me'])
  })

  test('following a link inside the page keeps the result', async () => {
    await mount()
    await submit('stripe.com')
    await settle(0, 'resolve', PAGE)
    location.search = '?url=stripe.com'
    await run(() => popstate())
    expect(view.result).toBe(PAGE)
    expect(requests).toHaveLength(1)
  })

  test('following a link inside the empty page keeps what is typed', async () => {
    await mount()
    await run(() => view.handleChange({ target: { value: 'stripe.com' } }))
    await run(() => popstate())
    expect(view.inputUrl).toBe('stripe.com')
  })

  test('an unrelated parameter survives going back, so a link keeps what is typed', async () => {
    await mount()
    await submit('stripe.com')
    location.search = '?utm_source=feed'
    await run(() => popstate())
    await run(() => view.handleChange({ target: { value: 'ogp.me' } }))
    await run(() => popstate())
    expect(view.inputUrl).toBe('ogp.me')
  })

  test('the shown url under another address keeps the result', async () => {
    await mount()
    await submit('stripe.com')
    await settle(0, 'resolve', PAGE)
    location.search = '?url=https%3A%2F%2Fstripe.com'
    await run(() => popstate())
    expect(view.result).toBe(PAGE)
    expect(requests).toHaveLength(1)
  })

  test('going back to the previous url loads it again', async () => {
    await mount()
    await submit('stripe.com')
    await submit('ogp.me')
    location.search = '?url=stripe.com'
    await run(() => popstate())
    expect(requests.map(({ url }) => url)).toEqual([
      'https://stripe.com',
      'https://ogp.me',
      'https://stripe.com'
    ])
  })

  test('going back to the empty page drops a pending request', async () => {
    await mount()
    await submit('stripe.com')
    location.search = ''
    await run(() => popstate())
    expect(view.inputUrl).toBe('')
    expect(view.currentUrl).toBe('')
    expect(view.isLoading).toBe(false)
    await settle(0, 'resolve', PAGE)
    expect(view.result).toBe(null)
  })

  test('typing clears the error', async () => {
    await mount()
    await submit('nope')
    await run(() => view.handleChange({ target: { value: 'n' } }))
    expect(view.inputError).toBe('')
    expect(view.inputUrl).toBe('n')
  })

  test('blur back to the submitted link clears the error', async () => {
    await mount()
    await submit('stripe.com')
    await submit('nope')
    await run(() => view.handleBlur({ target: { value: 'nope' } }))
    expect(view.inputError).toBe(INVALID_INPUT)
    await run(() => view.handleBlur({ target: { value: ' stripe.com ' } }))
    expect(view.inputError).toBe('')
  })

  test('escape restores the submitted link and skips the blur check', async () => {
    await mount()
    await submit('stripe.com')
    await submit('nope')
    const target = { blur: vi.fn(), value: 'nope' }
    await run(() => view.handleKeyDown({ key: 'Escape', target }))
    expect(view.inputUrl).toBe('stripe.com')
    expect(view.inputError).toBe('')
    expect(target.blur).toHaveBeenCalledOnce()
    await run(() => view.handleBlur({ target: { value: 'nope' } }))
    expect(view.inputError).toBe('')
  })

  test('other keys leave the field alone', async () => {
    await mount()
    await run(() => view.handleChange({ target: { value: 'typed' } }))
    const target = { blur: vi.fn() }
    await run(() => view.handleKeyDown({ key: 'Enter', target }))
    expect(view.inputUrl).toBe('typed')
    expect(target.blur).not.toHaveBeenCalled()
  })

  test('a superseded failure never shows over the newer request', async () => {
    await mount()
    await submit('stripe.com')
    await submit('ogp.me')
    await settle(0, 'reject', new Error('boom'))
    expect(view.error).toBe(null)
    expect(view.isLoading).toBe(true)
  })

  test('a new request clears the last result and the last error', async () => {
    await mount()
    await submit('stripe.com')
    await settle(0, 'resolve', PAGE)
    await submit('ogp.me')
    expect(view.result).toBe(null)
    await settle(1, 'reject', new Error('boom'))
    await submit('stripe.com')
    expect(view.error).toBe(null)
  })

  test('enter skips the blur it causes, then blur checks again', async () => {
    await mount()
    await submit('stripe.com')
    await submit('nope')
    await run(() => view.handleBlur({ target: { value: 'stripe.com' } }))
    expect(view.inputError).toBe(INVALID_INPUT)
    await run(() => view.handleBlur({ target: { value: 'nope' } }))
    expect(view.inputError).toBe(INVALID_INPUT)
    await run(() => view.handleBlur({ target: { value: 'stripe.com' } }))
    expect(view.inputError).toBe('')
  })

  test('escape skips the blur it causes', async () => {
    await mount()
    await submit('stripe.com')
    await run(() => view.handleBlur({ target: { value: 'stripe.com' } }))
    await run(() =>
      view.handleKeyDown({ key: 'Escape', target: { blur () {} } })
    )
    await run(() => view.handleExample('nope'))
    expect(view.inputError).toBe(INVALID_INPUT)
    await run(() => view.handleBlur({ target: { value: 'stripe.com' } }))
    expect(view.inputError).toBe(INVALID_INPUT)
  })

  test('the field follows a url the query gets later', async () => {
    await mount()
    globalThis.__query.value = { url: 'ogp.me' }
    await mount()
    expect(view.inputUrl).toBe('ogp.me')
    expect(requests).toHaveLength(0)
  })

  test('going back to the empty page clears the query and asks for nothing', async () => {
    await mount()
    expect(view.inputError).toBe('')
    await submit('stripe.com')
    location.search = ''
    await run(() => popstate())
    expect(globalThis.__query.set).toHaveBeenLastCalledWith(
      {},
      { replace: true, navigate: false }
    )
    expect(view.inputError).toBe('')
  })
})
