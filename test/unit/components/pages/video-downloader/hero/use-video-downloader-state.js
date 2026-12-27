import { act, createElement } from 'react'
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'

import { trackEvent } from 'helpers/gtag'
import {
  EMPTY_INPUT,
  FETCH_EVENT,
  FETCH_FAILED,
  INVALID_INPUT,
  useVideoDownloaderState
} from '../../../../../../src/components/pages/video-downloader/hero/use-video-downloader-state'
import { createHeadlessRoot } from '../../../../../utils/headless-root'

vi.mock('components/hook/use-query-state', () => ({
  useQueryState: () => [globalThis.__query.value, globalThis.__query.set]
}))

vi.mock('helpers/video-downloader', () => ({
  fetchVideo: url => globalThis.__fetchVideo(url)
}))

vi.mock('helpers/gtag', () => ({ trackEvent: vi.fn() }))

const FOUND = { video: { url: 'https://video.example/a.mp4' }, title: 'A' }
const OTHER = { video: { url: 'https://video.example/b.mp4' }, title: 'B' }

describe('useVideoDownloaderState', () => {
  let root
  let view
  let requests
  let popstate
  let location

  const Probe = () => {
    view = useVideoDownloaderState()
    return null
  }

  const mount = () => act(async () => root.render(createElement(Probe)))
  const run = fn => act(async () => fn())
  const settle = (index, how, value) =>
    act(async () => requests[index][how](value))
  const submit = async value => {
    await run(() => view.handleChange({ target: { value } }))
    await run(() => view.handleSubmit({ preventDefault () {} }))
  }
  const blur = value => run(() => view.handleBlur({ target: { value } }))

  beforeEach(() => {
    requests = []
    location = { search: '' }
    globalThis.__query = {
      value: {},
      set: vi.fn((next, { replace = false } = {}) => {
        const { value } = globalThis.__query
        globalThis.__query.value = replace ? next : { ...value, ...next }
      })
    }
    vi.stubGlobal(
      '__fetchVideo',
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
    expect(view.inputError).toBe('')
    expect(requests).toHaveLength(0)
  })

  test('asks for a link when the field is empty', async () => {
    await mount()
    await submit('   ')
    expect(view.inputError).toBe(EMPTY_INPUT)
    expect(requests).toHaveLength(0)
  })

  test('rejects text that is not a url', async () => {
    await mount()
    await submit('not a url')
    expect(view.inputError).toBe(INVALID_INPUT)
    expect(requests).toHaveLength(0)
  })

  test('finds the video and records the url in the query', async () => {
    await mount()
    await submit('  x.com/a/status/1 ')

    expect(requests.map(({ url }) => url)).toEqual(['https://x.com/a/status/1'])
    expect(globalThis.__query.set).toHaveBeenCalledWith({
      url: 'x.com/a/status/1'
    })
    expect(view.isLoading).toBe(true)
    expect(view.inputUrl).toBe('x.com/a/status/1')
    expect(trackEvent).toHaveBeenCalledWith(FETCH_EVENT)

    await settle(0, 'resolve', FOUND)
    expect(view.result).toBe(FOUND)
    expect(view.currentUrl).toBe('x.com/a/status/1')
    expect(view.isLoading).toBe(false)
  })

  test('shows a fetch failure as an error', async () => {
    await mount()
    await submit('x.com/a/status/1')
    await settle(0, 'reject', new Error('boom'))
    expect(view.result).toBe(null)
    expect(view.error).toBeTruthy()
    expect(view.isLoading).toBe(false)
  })

  test('uses the fallback message for a failure without one', async () => {
    await mount()
    await submit('x.com/a/status/1')
    await settle(0, 'reject', {})
    expect(view.error.message).toBe(FETCH_FAILED)
  })

  test('a superseded request never touches the newer one', async () => {
    await mount()
    await submit('x.com/a/status/1')
    await submit('x.com/a/status/2')

    await settle(0, 'resolve', FOUND)
    expect(view.isLoading).toBe(true)
    expect(view.result).toBe(null)

    await settle(1, 'resolve', OTHER)
    expect(view.result).toBe(OTHER)
    expect(view.isLoading).toBe(false)
  })

  test('a superseded request that finishes last keeps the newer spinner', async () => {
    await mount()
    await submit('x.com/a/status/1')
    await submit('x.com/a/status/2')
    await settle(0, 'reject', new Error('late'))
    expect(view.isLoading).toBe(true)
    expect(view.error).toBe(null)
  })

  test('does not fetch again for the link already shown', async () => {
    await mount()
    await submit('x.com/a/status/1')
    await settle(0, 'resolve', FOUND)
    await submit('x.com/a/status/1')
    expect(requests).toHaveLength(1)
  })

  test('pressing find again while loading restarts the request', async () => {
    await mount()
    await submit('x.com/a/status/1')
    await submit('x.com/a/status/1')
    expect(requests).toHaveLength(2)
  })

  test('fetches the same link again while an error is shown', async () => {
    globalThis.__query.value = { state: 'ERATE' }
    await mount()
    await submit('x.com/a/status/1')
    await settle(0, 'resolve', FOUND)
    await submit('x.com/a/status/1')
    expect(requests).toHaveLength(2)
  })

  test('retries the current link', async () => {
    await mount()
    await submit('x.com/a/status/1')
    await settle(0, 'reject', new Error('boom'))
    await run(() => view.retry())
    expect(requests.map(({ url }) => url)).toEqual([
      'https://x.com/a/status/1',
      'https://x.com/a/status/1'
    ])
  })

  test('loads the url from the query once, without rewriting it', async () => {
    globalThis.__query.value = { url: 'x.com/a/status/1' }
    await mount()
    expect(view.inputUrl).toBe('x.com/a/status/1')
    expect(requests).toHaveLength(1)
    expect(globalThis.__query.set).not.toHaveBeenCalled()

    await settle(0, 'resolve', FOUND)
    await submit('x.com/a/status/2')
    expect(requests.map(({ url }) => url)).toEqual([
      'https://x.com/a/status/1',
      'https://x.com/a/status/2'
    ])
  })

  test('keeps an invalid url from the query in the field', async () => {
    globalThis.__query.value = { url: 'nope' }
    await mount()
    expect(view.inputUrl).toBe('nope')
    expect(view.inputError).toBe(INVALID_INPUT)
  })

  test('an example fetches and records its url', async () => {
    await mount()
    await run(() => view.handleExample('https://streamable.com/moo'))
    expect(requests.map(({ url }) => url)).toEqual([
      'https://streamable.com/moo'
    ])
    expect(globalThis.__query.set).toHaveBeenCalledWith({
      url: 'https://streamable.com/moo'
    })
    expect(trackEvent).toHaveBeenCalledWith(FETCH_EVENT)
  })

  test('going back to a url loads it and syncs the query without navigating', async () => {
    await mount()
    location.search = '?url=x.com%2Fa%2Fstatus%2F3'
    await run(() => popstate())
    expect(globalThis.__query.set).toHaveBeenCalledWith(
      { url: 'x.com/a/status/3' },
      { replace: true, navigate: false }
    )
    expect(requests.map(({ url }) => url)).toEqual(['https://x.com/a/status/3'])
    expect(globalThis.__query.set).toHaveBeenCalledTimes(1)
  })

  test('following a link inside the page keeps the video and what is typed', async () => {
    await mount()
    await submit('x.com/a/status/1')
    await settle(0, 'resolve', FOUND)
    await run(() => view.handleChange({ target: { value: 'x.com/b' } }))
    location.search = '?url=x.com%2Fa%2Fstatus%2F1'
    await run(() => popstate())
    expect(view.result).toBe(FOUND)
    expect(view.inputUrl).toBe('x.com/b')
    expect(requests).toHaveLength(1)
  })

  test('following a link inside the empty page keeps what is typed', async () => {
    await mount()
    await run(() => view.handleChange({ target: { value: 'x.com/b' } }))
    await run(() => popstate())
    expect(view.inputUrl).toBe('x.com/b')
  })

  test('an unrelated parameter survives going back, so a link keeps what is typed', async () => {
    await mount()
    await submit('x.com/a/status/1')
    location.search = '?utm_source=feed'
    await run(() => popstate())
    await run(() => view.handleChange({ target: { value: 'x.com/b' } }))
    await run(() => popstate())
    expect(view.inputUrl).toBe('x.com/b')
  })

  test('the shown url under another address keeps the video', async () => {
    await mount()
    await submit('x.com/a/status/1')
    await settle(0, 'resolve', FOUND)
    location.search = '?url=x.com%2Fa%2Fstatus%2F1&utm_source=feed'
    await run(() => popstate())
    expect(view.result).toBe(FOUND)
    expect(requests).toHaveLength(1)
  })

  test('going back and forward between two urls loads each one', async () => {
    await mount()
    await submit('x.com/a/status/1')
    await submit('x.com/a/status/2')
    location.search = '?url=x.com%2Fa%2Fstatus%2F1'
    await run(() => popstate())
    location.search = '?url=x.com%2Fa%2Fstatus%2F2'
    await run(() => popstate())
    expect(requests.map(({ url }) => url.slice(-1))).toEqual([
      '1',
      '2',
      '1',
      '2'
    ])
  })

  test('going back to the empty page clears everything and drops a pending request', async () => {
    await mount()
    await submit('x.com/a/status/1')
    location.search = ''
    await run(() => popstate())

    expect(globalThis.__query.set).toHaveBeenLastCalledWith(
      {},
      { replace: true, navigate: false }
    )
    expect(view.inputUrl).toBe('')
    expect(view.currentUrl).toBe('')
    expect(view.isLoading).toBe(false)
    expect(view.inputError).toBe('')

    await settle(0, 'resolve', FOUND)
    expect(view.result).toBe(null)

    await submit('x.com/a/status/1')
    expect(requests).toHaveLength(2)
  })

  test('going back to an invalid url drops the shown video', async () => {
    await mount()
    await submit('x.com/a/status/1')
    await settle(0, 'resolve', FOUND)
    await submit('x.com/a/status/2')
    location.search = '?url=nope'
    await run(() => popstate())

    expect(view.result).toBe(null)
    expect(view.currentUrl).toBe('')
    expect(view.isLoading).toBe(false)
    expect(view.inputUrl).toBe('nope')
    expect(view.inputError).toBe(INVALID_INPUT)

    await settle(1, 'resolve', OTHER)
    expect(view.result).toBe(null)
  })

  test('going back to a blank url drops the shown video', async () => {
    await mount()
    await submit('x.com/a/status/1')
    await settle(0, 'resolve', FOUND)
    location.search = '?url=%20'
    await run(() => popstate())
    expect(view.result).toBe(null)
    expect(view.inputError).toBe(EMPTY_INPUT)
  })

  test('typing clears the error', async () => {
    await mount()
    await submit('nope')
    await run(() => view.handleChange({ target: { value: 'nop' } }))
    expect(view.inputError).toBe('')
    expect(view.inputUrl).toBe('nop')
  })

  test('blur after a submit is ignored once', async () => {
    await mount()
    await submit('x.com/a/status/1')
    await submit('nope')
    await blur('x.com/a/status/1')
    expect(view.inputError).toBe(INVALID_INPUT)
  })

  test('blur back to the submitted link clears the error', async () => {
    await mount()
    await submit('x.com/a/status/1')
    await submit('nope')
    await blur('nope')
    await blur('nope')
    expect(view.inputError).toBe(INVALID_INPUT)
    await blur(' x.com/a/status/1 ')
    expect(view.inputError).toBe('')
  })

  test('escape restores the submitted link and clears the error', async () => {
    await mount()
    await submit('x.com/a/status/1')
    await submit('nope')
    await blur('nope')
    const target = { blur: vi.fn() }
    await run(() => view.handleKeyDown({ key: 'Escape', target }))
    expect(view.inputUrl).toBe('x.com/a/status/1')
    expect(target.blur).toHaveBeenCalledOnce()
    expect(view.inputError).toBe('')
  })

  test('other keys leave the field alone', async () => {
    await mount()
    await submit('x.com/a/status/1')
    await run(() => view.handleChange({ target: { value: 'typed' } }))
    const target = { blur: vi.fn() }
    await run(() => view.handleKeyDown({ key: 'Enter', target }))
    expect(view.inputUrl).toBe('typed')
    expect(target.blur).not.toHaveBeenCalled()
  })
})
