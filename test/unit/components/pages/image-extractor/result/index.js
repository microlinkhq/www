import { createElement } from 'react'
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'

import { ImagesResult } from '../../../../../../src/components/pages/image-extractor/result'
import { trackEvent } from 'helpers/gtag'
import { mountInFakeDom } from '../../../../../utils/fake-dom'

vi.mock('helpers/gtag', () => ({ trackEvent: vi.fn() }))
vi.mock('helpers/copy-text', () => ({
  copyText: async text => Boolean(globalThis.__images.copied.push(text))
}))
vi.mock('helpers/save-blob', () => ({
  saveBlob: (blob, filename) => globalThis.__images.saved.push(filename)
}))
vi.mock('helpers/zip-files', () => ({
  zipBlobs: async files => {
    globalThis.__images.zipped.push(files.map(({ filename }) => filename))
    if (globalThis.__images.zipFails) throw new Error('too big')
    await globalThis.__images.zipping
    return 'zip'
  }
}))
vi.mock('helpers/image-extractor', async importOriginal => ({
  ...(await importOriginal()),
  readDirect: async ({ url }) => globalThis.__images.direct(url),
  readThroughApi: async ({ url }) => globalThis.__images.api(url)
}))

const image = (name, extra) => ({
  url: `https://cdn.example/${name}.png`,
  inline: false,
  filename: `${name}.png`,
  format: 'png',
  width: 20,
  height: 10,
  size: '2 kB',
  ...extra
})

const IMAGES = [image('a'), image('b'), image('c')]

const refuse =
  (...names) =>
    url => {
      if (names.some(name => url.endsWith(`/${name}.png`))) {
        throw new Error('CORS')
      }
      return 'blob'
    }

const pending = () => new Promise(() => {})

const deferred = () => {
  const releases = []
  const read = vi.fn(() => new Promise(resolve => releases.push(resolve)))
  return { read, release: () => releases.forEach(resolve => resolve('blob')) }
}

const settle = () => new Promise(resolve => setTimeout(resolve, 5))

describe('ImagesResult', () => {
  let page
  let state

  const mount = async (images = IMAGES) => {
    page = await mountInFakeDom(
      createElement(ImagesResult, {
        images,
        pageUrl: 'https://www.example.com/gallery?a=b'
      }),
      {
        window: { location: { pathname: '/tools/image-extractor', search: '' } }
      }
    )
  }
  const text = () =>
    page.all(node => node.nodeName === 'BODY')[0]?.textContent ??
    page.all(node => node.nodeType === 1)[0].textContent
  const button = label =>
    page.all(
      node =>
        node.nodeName === 'BUTTON' &&
        (node.attributes['aria-label'] ?? node.textContent).startsWith(label)
    )[0]
  const click = async label => {
    await page.run(() => {
      page.props(button(label)).onClick()
    })
    await page.run(settle)
  }
  const toggle = label =>
    page.run(() =>
      page
        .props(page.all(node => node.attributes['aria-label'] === label)[0])
        .onChange()
    )

  const toggleAll = () =>
    page.run(() =>
      page.props(page.all(node => node.nodeName === 'INPUT')[0]).onChange()
    )

  beforeEach(() => {
    state = globalThis.__images = {
      copied: [],
      saved: [],
      zipped: [],
      direct: () => 'blob',
      api: vi.fn(() => 'blob')
    }
  })

  afterEach(async () => {
    await page.unmount()
    vi.unstubAllGlobals()
    vi.clearAllMocks()
    delete globalThis.__images
  })

  test('lists every image with its dimensions, format and size', async () => {
    await mount([
      IMAGES[0],
      image('b', { width: null, size: null, format: '' }),
      image('c', { height: null })
    ])
    expect(text()).toContain('3 images on example.com')
    expect(text()).toContain('20 × 10')
    expect(text()).toContain('PNG · 2 kB')
    expect(text().match(/Unknown dimensions/g)).toHaveLength(2)
    expect(text()).toContain('Unknown format')
  })

  test('has no download outcome to tell before the first download', async () => {
    await mount()
    const notice = page.all(node => node.attributes?.role === 'status')[1]
    expect(notice.childNodes).toHaveLength(0)
  })

  test('replaces a preview that does not load', async () => {
    await mount([IMAGES[0]])
    const preview = () => page.all(node => node.nodeName === 'IMG')[0]
    expect(page.props(preview()).referrerPolicy).toBe('no-referrer')
    await page.run(() => page.props(preview()).onError())
    expect(preview()).toBeUndefined()
    expect(text()).toContain('No preview')
  })

  test('offers a screenshot of the same page when there are no images', async () => {
    await mount([])
    expect(text()).toContain('No images found on this page')
    expect(
      page.all(node => node.nodeName === 'A')[0].attributes.href
    ).toContain(
      '/tools/website-screenshot?url=https%3A%2F%2Fwww.example.com%2Fgallery%3Fa%3Db'
    )
  })

  test('downloads everything in one ZIP', async () => {
    await mount()
    await click('Download 3')
    expect(state.zipped).toEqual([['a.png', 'b.png', 'c.png']])
    expect(state.saved).toEqual(['example.com-images.zip'])
    expect(text()).toContain('Saved 3 images.')
    expect(text()).not.toContain('The browser couldn’t save')
    expect(trackEvent).toHaveBeenCalledWith('image extractor download', {
      images: 3
    })
  })

  test('downloads and copies only the selected images', async () => {
    await mount()
    await toggle('Select b.png')
    await click('Download 2')
    await click('Copy URLs')
    expect(state.zipped).toEqual([['a.png', 'c.png']])
    expect(state.copied).toEqual([
      'https://cdn.example/a.png\nhttps://cdn.example/c.png'
    ])
  })

  test('selects none and all with one checkbox', async () => {
    await mount()
    const all = page.all(node => node.nodeName === 'INPUT')[0]
    const isChecked = () => page.props(all).checked
    expect([isChecked(), all.indeterminate]).toEqual([true, false])
    await toggle('Select b.png')
    expect([isChecked(), all.indeterminate]).toEqual([false, true])
    await toggle('Select b.png')
    expect(text()).toContain('Select all (3 of 3)')
    await toggleAll()
    expect([isChecked(), all.indeterminate]).toEqual([false, false])
    expect(text()).toContain('Select all (0 of 3)')
    expect(page.props(button('Download 0')).disabled).toBe(true)
    expect(page.props(button('Copy URLs')).disabled).toBe(true)
    await toggleAll()
    expect(text()).toContain('Select all (3 of 3)')
  })

  test('leaves embedded images out of the copied links', async () => {
    await mount([
      IMAGES[0],
      image('b', { url: 'data:image/png', inline: true })
    ])
    await click('Copy URLs')
    expect(state.copied).toEqual(['https://cdn.example/a.png'])
    expect(trackEvent).toHaveBeenCalledWith('image extractor copy urls', {
      images: 1
    })
  })

  test('shows which image is downloading and starts no other', async () => {
    state.direct = vi.fn(pending)
    await mount()
    await click('Download b.png')
    expect(button('Download b.png').textContent).toContain('Downloading…')
    expect(button('Download b.png').childNodes).toHaveLength(2)
    expect(button('Download a.png').textContent).toBe('Download')
    expect(button('Download a.png').attributes['aria-disabled']).toBe('true')
    expect(page.props(button('Download 3')).disabled).toBe(true)
    await click('Download a.png')
    expect(state.direct).toHaveBeenCalledTimes(1)
  })

  test('downloads eight files at a time and says it is busy', async () => {
    state.direct = vi.fn(pending)
    await mount(Array.from({ length: 10 }, (_, index) => image(`n${index}`)))
    await click('Download 10')
    expect(state.direct).toHaveBeenCalledTimes(8)
    expect(button('Download 10').attributes['aria-busy']).toBe('true')
    expect(page.document.activeElement.attributes.role).toBe('status')
  })

  test('downloads one image under its own name, without a ZIP', async () => {
    await mount()
    await click('Download b.png')
    expect(state.saved).toEqual(['b.png'])
    expect(state.zipped).toEqual([])
  })

  test('saves what it can and spends no API request on the rest', async () => {
    state.direct = refuse('b')
    await mount()
    await click('Download 3')
    expect(state.zipped).toEqual([['a.png', 'c.png']])
    expect(text()).toContain('Saved 2 images.')
    expect(state.api).not.toHaveBeenCalled()
    const [open] = page.all(
      node => node.attributes['aria-label'] === 'Open image b.png in a new tab'
    )
    expect(open.attributes.href).toBe('https://cdn.example/b.png')
    expect(button('Use ').textContent).toBe('Use 1 API request')
    expect(text()).not.toContain('couldn’t be downloaded')
    await page.run(() => page.props(open).onClick())
    expect(trackEvent).toHaveBeenLastCalledWith('image extractor open image')
  })

  test('gets the blocked images through the API when asked', async () => {
    state.direct = refuse('b', 'c')
    await mount()
    await click('Download 3')
    await click('Use 2 API requests')
    expect(state.api).toHaveBeenCalledTimes(2)
    expect(state.zipped).toEqual([['b.png', 'c.png']])
    expect(text()).toContain('Saved 2 images.')
    expect(button('Use ')).toBeUndefined()
    expect(trackEvent).toHaveBeenLastCalledWith(
      'image extractor api download',
      { images: 2 }
    )
  })

  test('says it is using the API and keeps focus there', async () => {
    state.direct = refuse('b')
    state.api = pending
    await mount()
    await click('Download 3')
    page.document.activeElement.blur()
    await click('Use 1 API request')
    expect(text()).toContain('Getting the images through the API…')
    expect(page.document.activeElement.attributes.role).toBe('status')
  })

  test('keeps the link of every image that was blocked', async () => {
    state.direct = refuse('a', 'b')
    await mount()
    await click('Download a.png')
    expect(text()).not.toContain('Saved')
    await click('Download b.png')
    const links = page.all(node =>
      node.attributes['aria-label']?.startsWith('Open image')
    )
    expect(links).toHaveLength(2)
  })

  test('offers the download again once a retry works', async () => {
    state.direct = refuse('a', 'b')
    await mount()
    await click('Download 3')
    expect(button('Download a.png')).toBeUndefined()
    state.direct = refuse('b')
    await click('Download 3')
    expect(button('Download a.png')).toBeTruthy()
    expect(button('Download b.png')).toBeUndefined()
  })

  test('keeps the link of an image only the API can read', async () => {
    state.direct = refuse('b')
    await mount()
    await click('Download 3')
    await click('Use 1 API request')
    expect(button('Download b.png')).toBeUndefined()
  })

  test('says a dead image is missing, without offering to spend requests', async () => {
    state.direct = url => {
      if (url.endsWith('/b.png')) {
        throw Object.assign(new Error('404'), { isUnavailable: true })
      }
      return 'blob'
    }
    await mount()
    await click('Download 3')
    expect(text()).toContain('1 image couldn’t be downloaded.')
    expect(button('Use ')).toBeUndefined()
    expect(button('Download b.png')).toBeUndefined()
    expect(page.byLabel('Open image b.png in a new tab')).toBeTruthy()
  })

  test('a broken embedded image gets no dead link and no API offer', async () => {
    state.direct = () => {
      throw new TypeError('Failed to fetch')
    }
    await mount([image('b', { url: 'data:image/png;base64,@', inline: true })])
    await click('Download b.png')
    expect(text()).toContain('1 image couldn’t be downloaded.')
    expect(button('Download b.png')).toBeTruthy()
    expect(button('Use ')).toBeUndefined()
  })

  test('stops spending API requests and saves nothing after leaving', async () => {
    const { read, release } = deferred()
    state.direct = refuse('a', 'b', 'c')
    state.api = read
    await mount()
    await click('Download 3')
    await click('Use 3 API requests')
    const asked = state.api.mock.calls.length
    await page.unmount()
    release()
    await settle()
    expect(asked).toBeLessThan(3)
    expect(state.api).toHaveBeenCalledTimes(asked)
    expect(state.saved).toEqual([])
    expect(state.zipped).toEqual([])
    await mount()
  })

  test('saves nothing when a direct download ends after leaving', async () => {
    const { read, release } = deferred()
    state.direct = read
    await mount()
    await click('Download b.png')
    await page.unmount()
    release()
    await settle()
    expect(state.saved).toEqual([])
    await mount()
  })

  test('saves no ZIP that finishes after leaving', async () => {
    let finish
    state.zipping = new Promise(resolve => {
      finish = resolve
    })
    await mount()
    await click('Download 3')
    expect(state.zipped).toHaveLength(1)
    await page.unmount()
    finish()
    await settle()
    expect(state.saved).toEqual([])
    await mount()
  })

  test('moves focus to the outcome when several images are blocked', async () => {
    state.direct = refuse('a', 'b')
    await mount()
    await click('Download 3')
    expect(page.document.activeElement.attributes.role).toBe('status')
  })

  test('recovers focus the browser moved to the page body', async () => {
    state.direct = refuse('b')
    await mount()
    const { document } = page
    document.body = document.activeElement = document.createElement('body')
    await click('Download b.png')
    expect(document.activeElement.nodeName).toBe('A')
  })

  test('moves focus to the link that replaces a blocked download', async () => {
    state.direct = refuse('b')
    await mount()
    await click('Download b.png')
    expect(page.document.activeElement.attributes['aria-label']).toBe(
      'Open image b.png in a new tab'
    )
  })

  test('leaves focus alone when the visitor has moved on', async () => {
    state.direct = refuse('b')
    await mount()
    const [checkbox] = page.all(node => node.nodeName === 'INPUT')
    checkbox.focus()
    await click('Download 3')
    await click('Use 1 API request')
    expect(page.document.activeElement).toBe(checkbox)
  })

  test('moves focus to the outcome of the API downloads', async () => {
    state.direct = refuse('b')
    await mount()
    await click('Download 3')
    await click('Use 1 API request')
    expect(page.document.activeElement.textContent).toContain('Saved 1 image.')
  })

  test('says what the API could not get', async () => {
    state.direct = refuse('b')
    state.api = refuse('b')
    await mount()
    await click('Download 3')
    await click('Use 1 API request')
    expect(text()).toContain('1 image couldn’t be downloaded.')
  })

  test('says when the daily limit stops it', async () => {
    state.direct = refuse('b')
    state.api = () => {
      throw Object.assign(new Error('limit'), { code: 'ERATE' })
    }
    await mount()
    await click('Download 3')
    await click('Use 1 API request')
    expect(text()).toMatch(/limit|requests/i)
    expect(state.saved).toHaveLength(1)
  })

  test('keeps the images the daily limit left out ready to ask again', async () => {
    let isLimited = true
    state.direct = refuse('a', 'b', 'c')
    state.api = vi.fn(url => {
      if (url.endsWith('/a.png')) return 'blob'
      if (isLimited) throw Object.assign(new Error('limit'), { code: 'ERATE' })
      return 'blob'
    })
    await mount()
    await click('Download 3')
    await click('Use 3 API requests')
    expect(state.saved).toEqual(['a.png'])
    expect(text()).not.toContain('couldn’t be downloaded')
    isLimited = false
    state.api.mockClear()
    await click('Use 2 API requests')
    expect(state.api.mock.calls.flat()).toEqual([
      'https://cdn.example/b.png',
      'https://cdn.example/c.png'
    ])
    expect(state.zipped).toEqual([['b.png', 'c.png']])
  })

  test('can ask the API again after it was too busy', async () => {
    state.direct = refuse('b')
    state.api = () => {
      throw Object.assign(new Error('Too many requests at once.'), {
        code: 'ECONCURRENCY'
      })
    }
    await mount()
    await click('Download 3')
    await click('Use 1 API request')
    expect(text()).toContain('Too many requests at once.')
    expect(text()).not.toContain('couldn’t be downloaded')
    state.api = () => 'blob'
    await click('Use 1 API request')
    expect(state.saved).toContain('b.png')
    expect(text()).not.toContain('Too many requests at once.')
  })

  test('says when the ZIP fails and can be tried again', async () => {
    state.zipFails = true
    await mount()
    await click('Download 3')
    expect(text()).toContain('We couldn’t create the ZIP.')
    expect(text()).not.toContain('Saved')
    expect(page.props(button('Download 3')).disabled).toBe(false)
  })

  test('saves the images the API already returned without asking again', async () => {
    state.direct = refuse('a', 'b', 'c')
    await mount()
    await click('Download 3')
    state.zipFails = true
    await click('Use 3 API requests')
    expect(text()).toContain('We couldn’t create the ZIP.')
    expect(state.saved).toEqual([])
    state.zipFails = false
    await toggle('Select c.png')
    await click('Download 2')
    expect(state.zipped.at(-1)).toEqual(['a.png', 'b.png'])
    expect(state.saved).toEqual(['example.com-images.zip'])
    expect(state.api).toHaveBeenCalledTimes(3)
    expect(button('Use ')).toBeUndefined()
  })

  test('explains the blocked images even when the ZIP fails', async () => {
    state.zipFails = true
    state.direct = refuse('c')
    await mount()
    await click('Download 3')
    expect(text()).toContain('We couldn’t create the ZIP.')
    expect(text()).toContain('The browser couldn’t save 1 image')
    expect(button('Use 1 API request')).toBeTruthy()
  })
})
