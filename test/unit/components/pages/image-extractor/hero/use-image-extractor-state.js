import { act, createElement } from 'react'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'

import { useImageExtractorState } from '../../../../../../src/components/pages/image-extractor/hero/use-image-extractor-state'
import { createHeadlessRoot } from '../../../../../utils/headless-root'

vi.mock('components/hook/use-query-state', () => ({
  useQueryState: () => [{}, () => {}]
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

test('going back to another page loads its images', async () => {
  await run(() => view.handleExample(EXAMPLE))
  location.search = '?url=other.example'
  await run(() => popstate())
  expect(globalThis.__fetchImages).toHaveBeenLastCalledWith(
    'https://other.example'
  )
})

test('an example can be asked again after it fails', async () => {
  globalThis.__fetchImages.mockRejectedValueOnce(new Error('down'))
  await run(() => view.handleExample(EXAMPLE))
  expect(view.error).toBeTruthy()
  await run(() => view.handleExample(EXAMPLE))
  expect(view.images).toEqual([])
})
