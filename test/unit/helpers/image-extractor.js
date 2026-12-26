import { beforeEach, describe, expect, test, vi } from 'vitest'

import {
  IMAGES_QUERY,
  archiveName,
  fetchImages,
  readDirect,
  readImages,
  readThroughApi,
  toImages
} from '../../../src/helpers/image-extractor'
import microlink from '../../../src/helpers/microlink'

vi.mock('../../../src/helpers/microlink', () => ({
  default: { request: vi.fn() }
}))

const CAT = {
  url: 'https://cdn.example.com/a/cat%20photo.jpeg?w=20',
  type: 'jpeg',
  width: 20,
  height: 10,
  size_pretty: '2 kB'
}

const filenames = (...images) =>
  toImages({ images }).map(({ filename }) => filename)

beforeEach(() => microlink.request.mockReset())

describe('toImages', () => {
  test('describes an image by name, format, dimensions and size', () => {
    expect(toImages({ images: [CAT] })).toEqual([
      {
        url: CAT.url,
        inline: false,
        filename: 'cat-photo.jpg',
        format: 'jpg',
        width: 20,
        height: 10,
        size: '2 kB'
      }
    ])
  })

  test.each([
    ['no data', undefined],
    ['null images', { images: null }],
    ['no images', { images: [] }],
    ['images without a url', { images: [null, {}, { url: null }] }]
  ])('is empty for %s', (_, data) => {
    expect(toImages(data, 'https://a.example/gallery/')).toEqual([])
  })

  test('lists a repeated image once and drops tracking pixels', () => {
    const pixel = { url: 'https://t.example/p.gif', width: 1, height: 1 }
    const line = { url: 'https://t.example/line.png', width: 400, height: 1 }
    const rule = { url: 'https://t.example/rule.png', width: 1, height: 400 }
    expect(filenames(CAT, pixel, CAT, line, rule)).toEqual([
      'cat-photo.jpg',
      'line.png',
      'rule.png'
    ])
  })

  test.each([
    { width: null, height: null },
    { width: 1, height: null },
    { width: null, height: 1 }
  ])('keeps an image whose dimensions are not all known: %j', dimensions => {
    const unknown = { url: 'https://a.example/a.png', ...dimensions }
    expect(filenames(unknown)).toEqual(['a.png'])
  })

  test('reads the format from the file name when the API has none', () => {
    expect(
      filenames(
        { url: 'https://a.example/a.PNG' },
        { url: 'https://a.example/b', type: 'svg+xml' }
      )
    ).toEqual(['a.png', 'b.svg'])
  })

  test.each([
    'apng',
    'avif',
    'bmp',
    'gif',
    'heic',
    'heif',
    'ico',
    'jfif',
    'jxl',
    'png',
    'svg',
    'tif',
    'tiff',
    'webp'
  ])('reads %s from the file name', format => {
    expect(filenames({ url: `https://a.example/a.${format}` })).toEqual([
      `a.${format}`
    ])
  })

  test.each(['jpg', 'jpeg'])('reads %s from the file name as jpg', format => {
    expect(filenames({ url: `https://a.example/a.${format}` })).toEqual([
      'a.jpg'
    ])
  })

  test.each(['php', 'aspx', 'html'])(
    'does not take the .%s of a script for an image format',
    extension => {
      const [image] = toImages({
        images: [{ url: `https://a.example/thumb.${extension}?id=1` }]
      })
      expect(image).toMatchObject({ format: '', filename: 'thumb' })
    }
  )

  test('gives files with the same name different names', () => {
    expect(
      filenames(
        { url: 'https://a.example/x/logo.png' },
        { url: 'https://a.example/y/logo.png' }
      )
    ).toEqual(['logo.png', 'logo-2.png'])
  })

  test.each([
    ['https://a.example/', 'image'],
    ['https://a.example/%E0%A4%A.png', 'E0-A4-A.png'],
    ['https://a.example/avatar?v=4', 'avatar'],
    ['https://a.example/%2E%2E%2Fetc.png', 'etc.png'],
    ['https://a.example/фото_1.png', 'фото_1.png'],
    ['https://a.example/किताब.png', 'किताब.png'],
    [`https://a.example/${'𠮷'.repeat(100)}.gif`, `${'𠮷'.repeat(80)}.gif`],
    [`https://a.example/${'a'.repeat(200)}.gif`, `${'a'.repeat(80)}.gif`]
  ])('names %s safely', (url, filename) => {
    expect(filenames({ url })).toEqual([filename])
  })

  test('resolves relative links and drops the ones a browser can’t save', () => {
    const images = [
      '/a.png',
      '//c.example/b.png',
      'http://d.example/c.png',
      'http://[',
      'blob:x',
      'about:blank'
    ].map(url => ({ url }))
    images.push({ url: ['java', 'script:alert(1)'].join('') })
    expect(
      toImages({ images }, 'https://a.example/gallery/').map(({ url }) => url)
    ).toEqual([
      'https://a.example/a.png',
      'https://c.example/b.png',
      'http://d.example/c.png'
    ])
  })

  test('marks an embedded image as having no link', () => {
    const [image] = toImages({
      images: [{ url: 'data:image/png;base64,AAAA', type: 'png' }]
    })
    expect(image).toMatchObject({ inline: true, filename: 'image.png' })
  })
})

test('asks for the lazy-loaded address before the placeholder one', () => {
  expect(IMAGES_QUERY).toEqual({
    data: {
      images: { selectorAll: 'img', attr: ['data-src', 'src'], type: 'image' }
    },
    meta: false
  })
})

test('fetchImages asks for every image of the page in one request', async () => {
  microlink.request.mockResolvedValue({ data: { images: [CAT] } })
  expect(await fetchImages('https://example.com')).toHaveLength(1)
  expect(microlink.request.mock.calls).toEqual([
    ['https://example.com', IMAGES_QUERY]
  ])
})

test('the ZIP is named after the site', () => {
  expect(archiveName('https://www.example.com/a')).toBe(
    'example.com-images.zip'
  )
})

describe('reading a file', () => {
  test('directly, without telling the site where it is used', async () => {
    const fetcher = vi.fn(
      async () =>
        new Response('bytes', { headers: { 'content-type': 'image/png' } })
    )
    const blob = await readDirect(CAT, { fetcher })
    expect(await blob.text()).toBe('bytes')
    const [, options] = fetcher.mock.calls[0]
    expect(options.referrerPolicy).toBe('no-referrer')
    expect(options.signal).toBeInstanceOf(AbortSignal)
  })

  test('directly, asks again without the cache when the preview blocks it', async () => {
    const fetcher = vi.fn(async (_, { cache }) => {
      if (cache !== 'reload') throw new TypeError('CORS')
      return new Response('bytes', { headers: { 'content-type': 'image/png' } })
    })
    expect(await (await readDirect(CAT, { fetcher })).text()).toBe('bytes')
  })

  test('directly, cancels the download when the visitor leaves', async () => {
    const controller = new AbortController()
    const fetcher = vi.fn(
      (_, { signal }) =>
        new Promise((resolve, reject) => {
          if (signal.aborted) return reject(signal.reason)
          signal.addEventListener('abort', () => reject(signal.reason))
        })
    )
    const reading = readImages(
      [CAT],
      (image, options) => readDirect(image, { ...options, fetcher }),
      { concurrency: 1, signal: controller.signal }
    )
    controller.abort()
    expect((await reading).files).toEqual([])
    expect(fetcher.mock.calls.at(-1)[1].signal.aborted).toBe(true)
  })

  test('directly, asks for nothing once the visitor has left', async () => {
    const fetcher = vi.fn(async (_, { signal }) => signal.throwIfAborted())
    await expect(
      readDirect(CAT, { fetcher, signal: AbortSignal.abort() })
    ).rejects.toMatchObject({ name: 'AbortError' })
  })

  test('directly, gives up on a site that never answers', async () => {
    const timeout = new AbortController()
    vi.spyOn(AbortSignal, 'timeout').mockReturnValueOnce(timeout.signal)
    const fetcher = vi.fn(async () => {
      timeout.abort()
      throw new Error('timeout')
    })
    await expect(
      readDirect(CAT, { fetcher, signal: new AbortController().signal })
    ).rejects.toThrow('timeout')
    expect(fetcher.mock.calls[0][1].signal.aborted).toBe(true)
  })

  test.each(['application/octet-stream', 'binary/octet-stream'])(
    'directly, accepts a file served as %s',
    async type => {
      const fetcher = async () =>
        new Response('bytes', { headers: { 'content-type': type } })
      expect((await readDirect(CAT, { fetcher })).size).toBe(5)
    }
  )

  test('directly, accepts a file served without a type', async () => {
    const fetcher = async () => new Response(new Blob(['bytes']))
    expect((await readDirect(CAT, { fetcher })).size).toBe(5)
  })

  test.each([401, 403, 429])(
    'directly, reports a %s as blocked rather than not available',
    async status => {
      const fetcher = async () => new Response('no', { status })
      const error = await readDirect(CAT, { fetcher }).catch(error => error)
      expect(error.message).toContain(status)
      expect(error.isUnavailable).toBeUndefined()
    }
  )

  test.each([404, 500])(
    'directly, reports a %s as not available rather than blocked',
    async status => {
      const fetcher = async () =>
        new Response('no', { status, headers: { 'content-type': 'image/png' } })
      await expect(readDirect(CAT, { fetcher })).rejects.toMatchObject({
        isUnavailable: true
      })
    }
  )

  test('directly, refuses a web page served in place of the image', async () => {
    const fetcher = async () =>
      new Response('<h1>Sign in</h1>', {
        headers: { 'content-type': 'text/html' }
      })
    await expect(readDirect(CAT, { fetcher })).rejects.toMatchObject({
      isUnavailable: true
    })
  })

  test.each([
    ['a plain object', { 'content-type': 'image/png' }],
    ['a Headers object', new Headers({ 'content-type': 'image/png' })]
  ])('through the API with %s as headers', async (_, headers) => {
    const body = new TextEncoder().encode('bytes').buffer
    microlink.request.mockResolvedValue({ body, headers })
    const blob = await readThroughApi(CAT)
    expect(blob.type).toBe('image/png')
    expect(await blob.text()).toBe('bytes')
    expect(microlink.request).toHaveBeenCalledWith(CAT.url, {
      embed: 'url',
      meta: false
    })
  })

  test.each(['application/octet-stream', 'binary/octet-stream'])(
    'through the API, accepts a file served as %s',
    async type => {
      const body = new TextEncoder().encode('bytes').buffer
      microlink.request.mockResolvedValue({
        body,
        headers: new Headers({ 'content-type': type })
      })
      expect((await readThroughApi(CAT)).size).toBe(5)
    }
  )

  test('through the API, accepts a type in any case', async () => {
    microlink.request.mockResolvedValue({
      body: new ArrayBuffer(2),
      headers: new Headers({ 'content-type': 'Image/PNG' })
    })
    expect((await readThroughApi(CAT)).type).toBe('image/png')
  })

  test.each([
    ['another type', { 'content-type': 'application/json' }],
    ['no type', {}],
    ['no headers', undefined]
  ])('through the API, refuses an answer with %s', async (_, headers) => {
    microlink.request.mockResolvedValue({ body: new ArrayBuffer(2), headers })
    await expect(readThroughApi(CAT)).rejects.toThrow('The API found no image.')
  })
})

describe('readImages', () => {
  const IMAGES = ['a', 'b', 'c', 'd'].map(name => ({
    url: name,
    filename: `${name}.png`
  }))

  test('keeps page order and reports what is missing', async () => {
    const read = async ({ url }) => {
      if (url === 'b') throw new Error('blocked')
      return `blob ${url}`
    }
    expect(await readImages(IMAGES, read, { concurrency: 3 })).toEqual({
      files: [
        { filename: 'a.png', blob: 'blob a' },
        { filename: 'c.png', blob: 'blob c' },
        { filename: 'd.png', blob: 'blob d' }
      ],
      blocked: [IMAGES[1]],
      unavailable: [],
      unread: [],
      error: null
    })
  })

  test('does not report a missing image as one left to read', async () => {
    const read = async () => {
      throw Object.assign(new Error('404'), { isUnavailable: true })
    }
    const result = await readImages(IMAGES, read, { concurrency: 2 })
    expect(result.unavailable).toEqual(IMAGES)
    expect(result.unread).toEqual([])
  })

  test('never reads more than the limit at once', async () => {
    let active = 0
    let peak = 0
    await readImages(
      IMAGES,
      async () => {
        peak = Math.max(peak, ++active)
        await new Promise(resolve => setTimeout(resolve, 1))
        active--
      },
      { concurrency: 2 }
    )
    expect(peak).toBe(2)
  })

  test('stops asking once it is cancelled', async () => {
    const controller = new AbortController()
    const read = vi.fn(async () => controller.abort())
    await readImages(IMAGES, read, {
      concurrency: 1,
      signal: controller.signal
    })
    expect(read).toHaveBeenCalledTimes(1)
  })

  test('leaves a read that was cancelled midway to be read', async () => {
    const controller = new AbortController()
    const read = async () => {
      controller.abort()
      throw controller.signal.reason
    }
    const result = await readImages(IMAGES, read, {
      concurrency: 1,
      signal: controller.signal
    })
    expect(result.unread).toEqual(IMAGES)
    expect(result.blocked).toEqual([])
    expect(result.unavailable).toEqual([])
  })

  test.each([
    'ECONCURRENCY',
    'ETIMEOUT',
    'EBRWSRTIMEOUT',
    'EFATAL',
    'EFATALCLIENT',
    'EACCOUNT'
  ])('leaves an image refused with %s to ask again', async code => {
    const read = async ({ url }) => {
      if (url === 'b') throw Object.assign(new Error('busy'), { code })
      return url
    }
    const result = await readImages(IMAGES, read, { concurrency: 1 })
    expect(result.files).toHaveLength(3)
    expect(result.unread).toEqual([IMAGES[1]])
    expect(result.blocked).toEqual([])
    expect(result.error).toMatchObject({ code, message: 'busy' })
  })

  test.each([400, 401, 403, 404, 410, 499])(
    'does not offer to ask again for an image the API got a %s for',
    async statusCode => {
      const read = async () => {
        throw Object.assign(new Error('no'), {
          code: 'EFATALCLIENT',
          statusCode
        })
      }
      const result = await readImages([IMAGES[0]], read, { concurrency: 1 })
      expect(result.blocked).toEqual([IMAGES[0]])
      expect(result.unread).toEqual([])
      expect(result.error).toBeNull()
    }
  )

  test.each([
    ['EFATALCLIENT', 200],
    ['EFATALCLIENT', 408],
    ['EFATALCLIENT', 500],
    ['EFATALCLIENT', 502],
    ['ETIMEOUT', 408],
    ['EBRWSRTIMEOUT', 400],
    ['EFATAL', 400]
  ])(
    'leaves an image refused with %s and status %s to ask again',
    async (code, statusCode) => {
      const read = async () => {
        throw Object.assign(new Error('busy'), { code, statusCode })
      }
      const result = await readImages([IMAGES[0]], read, { concurrency: 1 })
      expect(result.unread).toEqual([IMAGES[0]])
      expect(result.error).toMatchObject({ code })
    }
  )

  test('tells the daily limit before a temporary refusal', async () => {
    const codes = { a: 'ERATE', b: 'ECONCURRENCY' }
    const read = async ({ url }) => {
      throw Object.assign(new Error('no'), { code: codes[url] })
    }
    const result = await readImages(IMAGES.slice(0, 2), read, {
      concurrency: 2
    })
    expect(result.error).toMatchObject({ code: 'ERATE' })
    expect(result.unread).toEqual(IMAGES.slice(0, 2))
  })

  test('stops asking once the daily limit is reached', async () => {
    const quota = Object.assign(new Error('limit'), { statusCode: 429 })
    const read = vi.fn(async ({ url }) => {
      if (url === 'b') throw quota
      return url
    })
    const result = await readImages(IMAGES, read, { concurrency: 1 })
    expect(read).toHaveBeenCalledTimes(2)
    expect(result.error).toMatchObject({ code: 'ERATE' })
    expect(result.unread).toEqual(IMAGES.slice(1))
    expect(result.blocked).toEqual([])
  })
})
