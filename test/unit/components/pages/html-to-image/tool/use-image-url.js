import { act, createElement } from 'react'
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'

import {
  EMPTY_IMAGE_URL,
  FAILED_IMAGE_URL,
  imageUrlState,
  useImageUrl
} from '../../../../../../src/components/pages/html-to-image/tool/use-image-url'
import { MAX_REQUEST_URL_LENGTH } from '../../../../../../src/helpers/html-to-image'
import { createHeadlessRoot } from '../../../../../utils/headless-root'

vi.mock('helpers/html-to-image', async importOriginal => ({
  ...(await importOriginal()),
  buildRender: (...args) => globalThis.__buildRender(...args)
}))

const DEBOUNCE_MS = 250
const SETTLED_MS = DEBOUNCE_MS + 150
const OPTIONS = { width: 1200, height: 630 }

const deferred = () => {
  let resolve, reject
  const promise = new Promise((...handlers) => ([resolve, reject] = handlers))
  return { promise, resolve, reject }
}

const renderFor = title => ({
  url: `https://api.microlink.io/?url=${title}`,
  target: `https://example.com/?title=${title}`,
  query: { screenshot: { type: 'png' } }
})

describe('imageUrlState', () => {
  test('a URL under the limit becomes the embed request for the code editor', () => {
    const query = { meta: false, screenshot: { type: 'png' } }
    expect(
      imageUrlState({
        url: 'https://api.microlink.io/?url=x',
        target: 'https://example.com/?title=Hi',
        query
      })
    ).toEqual({
      ...EMPTY_IMAGE_URL,
      url: 'https://api.microlink.io/?url=x',
      mqlCode: {
        url: 'https://example.com/?title=Hi',
        ...query,
        embed: 'screenshot.url'
      },
      tooLarge: false
    })
  })

  test('a URL over the limit is hidden', () => {
    expect(
      imageUrlState({ url: 'x'.repeat(MAX_REQUEST_URL_LENGTH + 1) })
    ).toEqual({ ...EMPTY_IMAGE_URL, tooLarge: true })
  })
})

describe('useImageUrl', () => {
  let root
  let view
  let builds

  const Probe = ({ html, values, options = OPTIONS }) => {
    view = useImageUrl(html, options, values)
    return null
  }

  const render = props =>
    act(async () => root.render(createElement(Probe, props)))

  const wait = ms => act(() => new Promise(resolve => setTimeout(resolve, ms)))

  const settle = (index, how, value) =>
    act(async () => {
      builds[index][how](value)
      await builds[index].promise.catch(() => {})
    })

  beforeEach(() => {
    builds = []
    vi.stubGlobal('__buildRender', (html, options, values) => {
      const build = deferred()
      builds.push({ ...build, values })
      return build.promise
    })
    root = createHeadlessRoot()
  })

  afterEach(async () => {
    await act(async () => root.unmount())
    vi.unstubAllGlobals()
  })

  test('builds the URL once typing pauses', async () => {
    await render({ html: '<h1>{{title}}</h1>', values: { title: 'Hi' } })
    expect(builds).toHaveLength(0)
    await wait(SETTLED_MS)
    expect(builds).toHaveLength(1)
    expect(builds[0].values).toEqual({ title: 'Hi' })
    await settle(0, 'resolve', renderFor('Hi'))
    expect(view.url).toBe('https://api.microlink.io/?url=Hi')
    expect(view.mqlCode).toMatchObject({
      url: 'https://example.com/?title=Hi',
      embed: 'screenshot.url'
    })
  })

  test('a slow build that finishes after a newer one never replaces it', async () => {
    await render({ html: '<h1>{{title}}</h1>', values: { title: 'One' } })
    await wait(SETTLED_MS)
    await render({ html: '<h1>{{title}}</h1>', values: { title: 'Two' } })
    await wait(SETTLED_MS)
    await settle(1, 'resolve', renderFor('Two'))
    await settle(0, 'resolve', renderFor('One'))
    expect(view.url).toBe('https://api.microlink.io/?url=Two')
  })

  test('an edit hides the previous URL until the URL for the new value is built', async () => {
    await render({ html: '<h1>{{title}}</h1>', values: { title: 'One' } })
    await wait(SETTLED_MS)
    await settle(0, 'resolve', renderFor('One'))
    expect(view.url).toBe('https://api.microlink.io/?url=One')
    await render({ html: '<h1>{{title}}</h1>', values: { title: 'Two' } })
    expect(view.url).toBe('')
    expect(view.mqlCode).toMatchObject({
      url: 'https://example.com/?title=One'
    })
    await wait(SETTLED_MS)
    await settle(1, 'resolve', renderFor('Two'))
    expect(view.url).toBe('https://api.microlink.io/?url=Two')
  })

  test.each([
    ['the HTML', { html: '<h2>{{title}}</h2>' }],
    ['the size', { options: { width: 640, height: 480 } }]
  ])(
    'an edit to %s hides the previous URL until its own URL is built',
    async (_, edit) => {
      const values = { title: 'One' }
      await render({ html: '<h1>{{title}}</h1>', values })
      await wait(SETTLED_MS)
      await settle(0, 'resolve', renderFor('One'))
      expect(view.url).toBe('https://api.microlink.io/?url=One')
      await render({ html: '<h1>{{title}}</h1>', values, ...edit })
      expect(view.url).toBe('')
      await wait(SETTLED_MS)
      await settle(1, 'resolve', renderFor('Two'))
      expect(view.url).toBe('https://api.microlink.io/?url=Two')
    }
  )

  test('a build that fails clears the URL and reports it instead of throwing', async () => {
    await render({ html: '<h1>{{title}}</h1>', values: { title: 'Hi' } })
    await wait(SETTLED_MS)
    await settle(0, 'reject', new Error('no CompressionStream'))
    expect(view).toEqual(FAILED_IMAGE_URL)
  })

  test('empty HTML has no URL and builds nothing', async () => {
    await render({ html: '  ', values: {} })
    await wait(SETTLED_MS)
    expect(builds).toHaveLength(0)
    expect(view).toEqual(EMPTY_IMAGE_URL)
  })
})
