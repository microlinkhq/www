import { act, createElement } from 'react'
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'

import { trackEvent } from 'helpers/gtag'
import {
  CAPTURE_EVENT,
  EMPTY_INPUT,
  FETCH_FAILED,
  INVALID_INPUT,
  useTweetScreenshotState
} from '../../../../../../src/components/pages/tweet-screenshot/hero/use-tweet-screenshot-state'
import { createHeadlessRoot } from '../../../../../utils/headless-root'

vi.mock('components/hook/use-query-state', () => ({
  useQueryState: () => [globalThis.__query.value, globalThis.__query.set]
}))

vi.mock('helpers/tweet-screenshot', async importOriginal => ({
  ...(await importOriginal()),
  fetchTweetScreenshot: input => globalThis.__fetchShot(input)
}))

vi.mock('helpers/gtag', () => ({ trackEvent: vi.fn() }))

const POST = 'https://x.com/jack/status/20'
const OTHER = 'https://x.com/nasa/status/99'
const FOUND = {
  found: true,
  id: '20',
  theme: 'light',
  image: 'https://img/a.png'
}
const MISSING = { found: false, id: '20', theme: 'light' }

describe('useTweetScreenshotState', () => {
  let root
  let view
  let requests
  let popstate
  let location
  let focus

  const Probe = () => {
    view = useTweetScreenshotState()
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
      '__fetchShot',
      input =>
        new Promise((resolve, reject) =>
          requests.push({ input, resolve, reject })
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

  test('starts on the light theme without a url', async () => {
    await mount()
    expect(view.inputUrl).toBe('')
    expect(view.theme).toBe('light')
    expect(requests).toHaveLength(0)
  })

  test('asks for a link when the field is empty and focuses it', async () => {
    await mount()
    await submit('   ')
    expect(view.inputError).toBe(EMPTY_INPUT)
    expect(focus).toHaveBeenCalledOnce()
    expect(requests).toHaveLength(0)
  })

  test('rejects a link that is not one post and focuses the field', async () => {
    await mount()
    await submit('https://x.com/jack')
    expect(view.inputError).toBe(INVALID_INPUT)
    expect(focus).toHaveBeenCalledOnce()
    expect(requests).toHaveLength(0)
  })

  test('captures the post in the chosen theme', async () => {
    await mount()
    await submit(`  ${POST} `)
    expect(requests.map(({ input }) => input)).toEqual([
      { id: '20', theme: 'light' }
    ])
    expect(globalThis.__query.set).toHaveBeenCalledWith({
      url: POST,
      theme: 'light'
    })
    expect(focus).not.toHaveBeenCalled()
    expect(trackEvent).toHaveBeenCalledWith(CAPTURE_EVENT)
    await settle(0, 'resolve', FOUND)
    expect(view.result).toBe(FOUND)
    expect(view.currentUrl).toBe(POST)
    expect(view.isLoading).toBe(false)
  })

  test('does not capture again when that post is already shown', async () => {
    await mount()
    await submit(POST)
    await settle(0, 'resolve', FOUND)
    await submit(POST)
    expect(requests).toHaveLength(1)
  })

  test('captures again when the post was not found', async () => {
    await mount()
    await submit(POST)
    await settle(0, 'resolve', MISSING)
    await submit(POST)
    expect(requests).toHaveLength(2)
  })

  test('captures again while an error is shown', async () => {
    await mount()
    await submit(POST)
    await settle(0, 'reject', new Error('boom'))
    await submit(POST)
    expect(requests).toHaveLength(2)
  })

  test('shows a fetch failure as an error', async () => {
    await mount()
    await submit(POST)
    await settle(0, 'reject', {})
    expect(view.result).toBe(null)
    expect(view.error.message).toBe(FETCH_FAILED)
    expect(view.isLoading).toBe(false)
  })

  test('a superseded request never touches the newer one', async () => {
    await mount()
    await submit(POST)
    await submit(OTHER)
    await settle(0, 'resolve', FOUND)
    expect(view.isLoading).toBe(true)
    expect(view.result).toBe(null)
    await settle(1, 'resolve', { ...FOUND, id: '99' })
    expect(view.result.id).toBe('99')
    expect(view.isLoading).toBe(false)
  })

  test('keeps the pasted draft when the theme changes', async () => {
    await mount()
    await submit(POST)
    await settle(0, 'resolve', FOUND)
    await run(() => view.handleChange({ target: { value: OTHER } }))
    globalThis.__query.set.mockClear()
    await run(() => view.handleTheme('dark'))
    expect(view.theme).toBe('dark')
    expect(view.inputUrl).toBe(OTHER)
    expect(view.result).toBe(FOUND)
    expect(requests).toHaveLength(1)
    expect(globalThis.__query.set).toHaveBeenCalledWith({
      url: POST,
      theme: 'dark'
    })
  })

  test('recaptures the shown post when its theme changes', async () => {
    await mount()
    await submit(POST)
    await settle(0, 'resolve', FOUND)
    await run(() => view.handleTheme('dark'))
    expect(requests.map(({ input }) => input)).toEqual([
      { id: '20', theme: 'light' },
      { id: '20', theme: 'dark' }
    ])
    expect(globalThis.__query.set).toHaveBeenLastCalledWith({
      url: POST,
      theme: 'dark'
    })
  })

  test('stores the theme before a post is captured', async () => {
    await mount()
    await run(() => view.handleTheme('dark'))
    expect(view.theme).toBe('dark')
    expect(globalThis.__query.set).toHaveBeenCalledWith({ theme: 'dark' })
    expect(requests).toHaveLength(0)
  })

  test('ignores a theme that is already selected', async () => {
    await mount()
    globalThis.__query.set.mockClear()
    await run(() => view.handleTheme('light'))
    expect(globalThis.__query.set).not.toHaveBeenCalled()
    expect(requests).toHaveLength(0)
  })

  test('loads the post and theme from the query without rewriting it', async () => {
    globalThis.__query.value = { url: POST, theme: 'dark' }
    await mount()
    expect(view.theme).toBe('dark')
    expect(requests.map(({ input }) => input)).toEqual([
      { id: '20', theme: 'dark' }
    ])
    expect(globalThis.__query.set).not.toHaveBeenCalled()
  })

  test('falls back to light for an unknown theme in the query', async () => {
    globalThis.__query.value = { url: POST, theme: 'sepia' }
    await mount()
    expect(view.theme).toBe('light')
    expect(requests[0].input.theme).toBe('light')
  })

  test('an example captures in the current theme', async () => {
    await mount()
    await run(() => view.handleTheme('dark'))
    await run(() => view.handleExample(POST))
    expect(requests.map(({ input }) => input)).toEqual([
      { id: '20', theme: 'dark' }
    ])
    expect(trackEvent).toHaveBeenCalledWith(CAPTURE_EVENT)
  })

  test('retries a failed capture', async () => {
    await mount()
    await submit(POST)
    await settle(0, 'reject', new Error('boom'))
    await run(() => view.retry())
    expect(requests).toHaveLength(2)
    expect(requests[1].input).toEqual({ id: '20', theme: 'light' })
  })

  test('going back loads the url and theme without navigating', async () => {
    await mount()
    location.search = `?url=${encodeURIComponent(OTHER)}&theme=dark`
    await run(() => popstate())
    expect(globalThis.__query.set).toHaveBeenCalledWith(
      { url: OTHER, theme: 'dark' },
      { replace: true, navigate: false }
    )
    expect(requests.map(({ input }) => input)).toEqual([
      { id: '99', theme: 'dark' }
    ])
  })

  test('following a link inside the page keeps the capture', async () => {
    await mount()
    await submit(POST)
    await settle(0, 'resolve', FOUND)
    location.search = `?url=${encodeURIComponent(POST)}&theme=light`
    await run(() => popstate())
    expect(view.result).toBe(FOUND)
    expect(requests).toHaveLength(1)
  })

  test('following a link inside the empty page keeps what is typed', async () => {
    await mount()
    await run(() => view.handleChange({ target: { value: OTHER } }))
    await run(() => popstate())
    expect(view.inputUrl).toBe(OTHER)
  })

  test('following a link after going back to the empty page keeps what is typed', async () => {
    await mount()
    await submit(POST)
    await run(() => popstate())
    await run(() => view.handleChange({ target: { value: OTHER } }))
    await run(() => popstate())
    expect(view.inputUrl).toBe(OTHER)
  })

  test('following a link after picking a theme with a new post typed captures nothing', async () => {
    await mount()
    await submit(POST)
    await settle(0, 'resolve', FOUND)
    await run(() => view.handleChange({ target: { value: OTHER } }))
    await run(() => view.handleTheme('dark'))
    location.search = `?${new URLSearchParams(globalThis.__query.value)}`
    await run(() => popstate())
    expect(view.inputUrl).toBe(OTHER)
    expect(view.result).toBe(FOUND)
    expect(requests).toHaveLength(1)
  })

  test('going back to the capture on screen restores its theme without a request', async () => {
    await mount()
    await submit(POST)
    await settle(0, 'resolve', FOUND)
    await run(() => view.handleChange({ target: { value: OTHER } }))
    await run(() => view.handleTheme('dark'))
    expect(view.theme).toBe('dark')
    location.search = `?url=${encodeURIComponent(POST)}&theme=light`
    await run(() => popstate())
    expect(view.theme).toBe('light')
    expect(view.result).toBe(FOUND)
    expect(requests).toHaveLength(1)
  })

  test('going back to the other theme of the same post captures it', async () => {
    await mount()
    await submit(POST)
    await settle(0, 'resolve', FOUND)
    location.search = `?url=${encodeURIComponent(POST)}&theme=dark`
    await run(() => popstate())
    expect(view.theme).toBe('dark')
    expect(requests.map(({ input }) => input.theme)).toEqual(['light', 'dark'])
  })

  test('going back to the empty page drops a pending capture', async () => {
    await mount()
    await submit(POST)
    location.search = ''
    await run(() => popstate())
    expect(view.inputUrl).toBe('')
    expect(view.currentUrl).toBe('')
    expect(view.isLoading).toBe(false)
    await settle(0, 'resolve', FOUND)
    expect(view.result).toBe(null)
  })

  test('escape restores the submitted link and clears the error', async () => {
    await mount()
    await submit(POST)
    await submit('https://x.com/jack')
    const target = { blur: vi.fn() }
    await run(() => view.handleKeyDown({ key: 'Escape', target }))
    expect(view.inputUrl).toBe(POST)
    expect(view.inputError).toBe('')
    expect(target.blur).toHaveBeenCalledOnce()
  })

  test('blur back to the submitted post clears the error', async () => {
    await mount()
    await submit(POST)
    await submit('https://x.com/jack')
    await run(() =>
      view.handleBlur({ target: { value: 'https://x.com/jack' } })
    )
    expect(view.inputError).toBe(INVALID_INPUT)
    await run(() => view.handleBlur({ target: { value: POST } }))
    expect(view.inputError).toBe('')
  })

  test('a superseded failure never shows over the newer request', async () => {
    await mount()
    await submit(POST)
    await submit(OTHER)
    await settle(0, 'reject', new Error('boom'))
    expect(view.error).toBe(null)
    expect(view.isLoading).toBe(true)
  })

  test('a new capture clears the last result and the last error', async () => {
    await mount()
    await submit(POST)
    await settle(0, 'resolve', FOUND)
    await submit(OTHER)
    expect(view.result).toBe(null)
    await settle(1, 'reject', new Error('boom'))
    await submit(POST)
    expect(view.error).toBe(null)
  })

  test('typing clears the error', async () => {
    await mount()
    await submit('https://x.com/jack')
    await run(() => view.handleChange({ target: { value: 'h' } }))
    expect(view.inputError).toBe('')
    expect(view.inputUrl).toBe('h')
  })

  test('other keys leave the field alone', async () => {
    await mount()
    await run(() => view.handleChange({ target: { value: 'typed' } }))
    const target = { blur: vi.fn() }
    await run(() => view.handleKeyDown({ key: 'Enter', target }))
    expect(view.inputUrl).toBe('typed')
    expect(target.blur).not.toHaveBeenCalled()
  })

  test('enter skips the blur it causes, then blur checks again', async () => {
    await mount()
    await submit(POST)
    await submit('https://x.com/jack')
    await run(() => view.handleBlur({ target: { value: POST } }))
    expect(view.inputError).toBe(INVALID_INPUT)
    await run(() =>
      view.handleBlur({ target: { value: 'https://x.com/jack' } })
    )
    expect(view.inputError).toBe(INVALID_INPUT)
    await run(() => view.handleBlur({ target: { value: POST } }))
    expect(view.inputError).toBe('')
  })

  test('escape skips the blur it causes', async () => {
    await mount()
    await submit(POST)
    await run(() => view.handleBlur({ target: { value: POST } }))
    await run(() =>
      view.handleKeyDown({ key: 'Escape', target: { blur () {} } })
    )
    await run(() => view.handleExample('https://x.com/jack'))
    expect(view.inputError).toBe(INVALID_INPUT)
    await run(() => view.handleBlur({ target: { value: POST } }))
    expect(view.inputError).toBe(INVALID_INPUT)
  })

  test('the field follows a url the query gets later', async () => {
    await mount()
    globalThis.__query.value = { url: OTHER }
    await mount()
    expect(view.inputUrl).toBe(OTHER)
    expect(requests).toHaveLength(0)
  })

  test('going back to the empty page leaves the query as empty as the address', async () => {
    await mount()
    await submit(POST)
    location.search = ''
    await run(() => popstate())
    expect(globalThis.__query.set).toHaveBeenLastCalledWith(
      {},
      { replace: true, navigate: false }
    )
  })

  test('going back to an unknown theme loads light', async () => {
    await mount()
    location.search = `?url=${encodeURIComponent(OTHER)}&theme=sepia`
    await run(() => popstate())
    expect(view.theme).toBe('light')
    expect(requests.map(({ input }) => input)).toEqual([
      { id: '99', theme: 'light' }
    ])
  })

  test('going back to the empty page forgets the shown post', async () => {
    await mount()
    await submit(POST)
    await settle(0, 'resolve', FOUND)
    location.search = ''
    await run(() => popstate())
    await submit('https://x.com/jack')
    await run(() =>
      view.handleBlur({ target: { value: 'https://x.com/jack' } })
    )
    await run(() => view.handleBlur({ target: { value: POST } }))
    expect(view.inputError).toBe(INVALID_INPUT)
  })

  test('captures the shown post again while a forced error is on screen', async () => {
    globalThis.__query.value = { state: 'ERATE' }
    await mount()
    await submit(POST)
    await settle(0, 'resolve', FOUND)
    expect(view.error.code).toBe('ERATE')
    await submit(POST)
    expect(requests).toHaveLength(2)
  })

  test('recaptures the shown post in the new theme once the field is emptied', async () => {
    await mount()
    await submit(POST)
    await settle(0, 'resolve', FOUND)
    await run(() => view.handleChange({ target: { value: '' } }))
    await run(() => view.handleTheme('dark'))
    expect(requests.map(({ input }) => input)).toEqual([
      { id: '20', theme: 'light' },
      { id: '20', theme: 'dark' }
    ])
  })
})
