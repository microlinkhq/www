import { act, createElement } from 'react'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'

import { trackEvent } from 'helpers/gtag'
import { useImageExtractorState } from '../../../../../../src/components/pages/image-extractor/hero/use-image-extractor-state'
import { createHeadlessRoot } from '../../../../../utils/headless-root'

vi.mock('components/hook/use-query-state', () => ({
  useQueryState: () => [globalThis.__query, globalThis.__setQuery]
}))
vi.mock('helpers/gtag', () => ({ trackEvent: vi.fn() }))
vi.mock('helpers/image-extractor', () => ({
  fetchImages: url => globalThis.__fetchImages(url)
}))

const EXAMPLE = 'https://example.com/gallery'

let root
let view
let popstate
let location

const Probe = () => {
  view = useImageExtractorState()
  return null
}

const run = fn => act(async () => fn())

beforeEach(async () => {
  vi.stubGlobal(
    '__fetchImages',
    vi.fn(async () => [])
  )
  vi.stubGlobal('__query', {})
  vi.stubGlobal(
    '__setQuery',
    vi.fn((next, { replace = false } = {}) => {
      globalThis.__query = replace ? next : { ...globalThis.__query, ...next }
    })
  )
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
})

afterEach(async () => {
  await run(() => root.unmount())
  vi.unstubAllGlobals()
  vi.clearAllMocks()
})

test('starts empty', () => {
  expect(view.inputUrl).toBe('')
  expect(globalThis.__fetchImages).not.toHaveBeenCalled()
})

test('a shared link opens its page', async () => {
  await run(() => root.unmount())
  globalThis.__query = { url: EXAMPLE }
  root = createHeadlessRoot({
    window: { location, addEventListener () {}, removeEventListener () {} }
  })
  await run(() => root.render(createElement(Probe)))
  expect(globalThis.__fetchImages.mock.calls).toEqual([[EXAMPLE]])
  expect(view.inputUrl).toBe(EXAMPLE)
  expect(view.images).toEqual([])
})

test('a loaded page is counted and kept in the address', async () => {
  await run(() => view.handleExample(EXAMPLE))
  expect(trackEvent).toHaveBeenCalledWith('image extractor fetch')
  expect(globalThis.__setQuery.mock.calls).toEqual([[{ url: EXAMPLE }]])
})

test('submitting keeps the page and the error the submit left', async () => {
  const preventDefault = vi.fn()
  await run(() => view.handleExample(EXAMPLE))
  await run(() => view.handleChange({ target: { value: 'nope' } }))
  await run(() => view.handleSubmit({ preventDefault }))
  await run(() => view.handleBlur({ target: { value: EXAMPLE } }))
  expect(preventDefault).toHaveBeenCalledTimes(1)
  expect(view.inputError).toBeTruthy()
})

test('going back to the empty tool clears the page', async () => {
  await run(() => view.handleExample(EXAMPLE))
  await run(() => popstate())
  expect(view.images).toBeNull()
  expect(view.inputUrl).toBe('')
  expect(globalThis.__setQuery).toHaveBeenLastCalledWith(
    {},
    { replace: true, navigate: false }
  )
})

test('an example already on screen does not spend another request', async () => {
  await run(() => view.handleExample(EXAMPLE))
  expect(view.images).toEqual([])
  await run(() => view.handleExample(EXAMPLE))
  expect(globalThis.__fetchImages).toHaveBeenCalledTimes(1)
})

test('an example already on screen replaces a rejected input', async () => {
  await run(() => view.handleExample(EXAMPLE))
  await run(() => view.handleChange({ target: { value: 'nope' } }))
  await run(() => view.handleSubmit({ preventDefault () {} }))
  expect(view.inputError).toBeTruthy()
  await run(() => view.handleExample(EXAMPLE))
  expect(view.inputError).toBe('')
  expect(view.inputUrl).toBe(EXAMPLE)
})

test('clicking an example twice while it loads sends one request', async () => {
  globalThis.__fetchImages.mockReturnValue(new Promise(() => {}))
  await run(() => {
    view.handleExample(EXAMPLE)
    view.handleExample(EXAMPLE)
  })
  expect(globalThis.__fetchImages).toHaveBeenCalledTimes(1)
})

test('following a link inside the page keeps the images', async () => {
  await run(() => view.handleExample(EXAMPLE))
  location.search = `?url=${encodeURIComponent(EXAMPLE)}`
  await run(() => popstate())
  expect(view.images).toEqual([])
  expect(globalThis.__fetchImages).toHaveBeenCalledTimes(1)
})

test('following a link inside the empty page keeps what is typed', async () => {
  await run(() => view.handleChange({ target: { value: EXAMPLE } }))
  await run(() => popstate())
  expect(view.inputUrl).toBe(EXAMPLE)
})

test('an unrelated parameter survives going back, so a link keeps what is typed', async () => {
  await run(() => view.handleExample(EXAMPLE))
  location.search = '?utm_source=feed'
  await run(() => popstate())
  await run(() => view.handleChange({ target: { value: EXAMPLE } }))
  await run(() => popstate())
  expect(view.inputUrl).toBe(EXAMPLE)
})

test('the shown url under another address keeps the images', async () => {
  await run(() => view.handleExample(EXAMPLE))
  location.search = `?url=${encodeURIComponent(EXAMPLE)}&utm_source=feed`
  await run(() => popstate())
  expect(globalThis.__fetchImages).toHaveBeenCalledTimes(1)
})

test('going back to another page loads its images', async () => {
  await run(() => view.handleExample(EXAMPLE))
  location.search = '?url=other.example'
  await run(() => popstate())
  expect(globalThis.__fetchImages).toHaveBeenLastCalledWith(
    'https://other.example'
  )
})

test('a failed page can be tried again', async () => {
  globalThis.__fetchImages.mockRejectedValueOnce(new Error('down'))
  await run(() => view.handleExample(EXAMPLE))
  await run(() => view.retry())
  expect(view.images).toEqual([])
})

test('an example can be asked again after it fails', async () => {
  globalThis.__fetchImages.mockRejectedValueOnce(new Error('down'))
  await run(() => view.handleExample(EXAMPLE))
  expect(view.error).toBeTruthy()
  await run(() => view.handleExample(EXAMPLE))
  expect(view.images).toEqual([])
})
