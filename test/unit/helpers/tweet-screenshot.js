import { describe, expect, test, vi } from 'vitest'

import {
  CARD_TEXT,
  IMAGE_NOT_LOADED,
  REQUEST_OPTIONS,
  downloadScreenshot,
  embedUrlOf,
  fetchTweetScreenshot,
  postIdOf,
  screenshotAlt,
  screenshotFilename,
  themeOf,
  toPng,
  toScreenshotResult
} from '../../../src/helpers/tweet-screenshot'

const IMAGE = 'https://iad.microlink.io/card.png'
const CARD = 'NASA\n@NASA\n·\nFollow\nWe are not slowing down.'

describe('postIdOf', () => {
  test.each([
    ['https://x.com/NASA/status/2113776971603689874', '2113776971603689874'],
    ['https://twitter.com/jack/status/20', '20'],
    ['x.com/jack/status/20', '20'],
    ['  https://www.x.com/jack/status/20?s=20  ', '20'],
    ['https://mobile.twitter.com/jack/status/20/photo/1', '20'],
    ['https://twitter.com/jack/statuses/20', '20'],
    ['https://x.com/i/web/status/20', '20'],
    ['https://x.com/i/status/20', '20'],
    ['http://x.com/jack/status/20', '20'],
    ['https://m.x.com/jack/status/20', '20']
  ])('reads the id from %s', (input, id) => {
    expect(postIdOf(input)).toBe(id)
  })

  test.each([
    '',
    '   ',
    'https://x.com/NASA',
    'https://x.com/NASA/status/',
    'https://x.com/NASA/status/abc',
    'https://x.com/NASA/status/20abc',
    'https://example.com/NASA/status/20',
    'https://notx.com/NASA/status/20',
    'https://x.com.evil.test/NASA/status/20',
    'not a url',
    'javascript://x.com/u/status/1/%0Aalert(1)',
    'ftp://x.com/jack/status/20',
    null,
    undefined
  ])('rejects %j', input => {
    expect(postIdOf(input)).toBeNull()
  })
})

describe('embedUrlOf', () => {
  test('builds the embed page for the chosen theme', () => {
    expect(embedUrlOf('20', 'dark')).toBe(
      'https://platform.twitter.com/embed/Tweet.html?id=20&theme=dark'
    )
  })

  test('falls back to light for an unknown theme', () => {
    expect(embedUrlOf('20', 'sepia')).toMatch(/&theme=light$/)
    expect(embedUrlOf('20')).toMatch(/&theme=light$/)
    expect(themeOf(null)).toBe('light')
  })
})

describe('toScreenshotResult', () => {
  const post = { id: '20', theme: 'dark' }
  const card = { width: 1096, height: 446 }
  const uncropped = { width: 1100, height: 1600 }

  test('returns the image with the author read from the card text', () => {
    expect(
      toScreenshotResult({ post: CARD, screenshot: { url: IMAGE } }, post, card)
    ).toEqual({
      id: '20',
      theme: 'dark',
      found: true,
      image: IMAGE,
      name: 'NASA',
      handle: '@NASA',
      ...card
    })
  })

  test('keeps the image when the card text has no handle line', () => {
    expect(
      toScreenshotResult(
        { post: 'Just text', screenshot: { url: IMAGE } },
        post,
        card
      )
    ).toMatchObject({ found: true, name: null, handle: null })
  })

  test('trusts a cropped image when the card text came back empty', () => {
    expect(
      toScreenshotResult({ post: null, screenshot: { url: IMAGE } }, post, card)
    ).toMatchObject({ found: true, image: IMAGE, name: null, ...card })
  })

  test('trusts the card text when the image could not be measured', () => {
    expect(
      toScreenshotResult({ post: CARD, screenshot: { url: IMAGE } }, post)
    ).toMatchObject({ found: true, handle: '@NASA' })
  })

  test.each([
    [
      'no card and an uncropped image',
      { post: null, screenshot: { url: IMAGE } },
      uncropped
    ],
    [
      'a blank card and an uncropped image',
      { post: '  \n ', screenshot: { url: IMAGE } },
      uncropped
    ],
    ['a missing image', { post: CARD }, card],
    ['an empty payload', undefined, undefined]
  ])('reports a deleted post for %s', (_, data, size) => {
    expect(toScreenshotResult(data, post, size)).toEqual({
      ...post,
      found: false
    })
  })

  test('reports a failed capture, not a deleted post, when the image did not load', () => {
    expect(() =>
      toScreenshotResult({ post: null, screenshot: { url: IMAGE } }, post, {})
    ).toThrow(IMAGE_NOT_LOADED)
  })
})

describe('fetchTweetScreenshot', () => {
  test('captures the embed page and checks the card in one request', async () => {
    const request = vi.fn(async () => ({
      data: { post: CARD, screenshot: { url: IMAGE } }
    }))
    const sizeOf = vi.fn(async () => ({ width: 1096, height: 446 }))

    const result = await fetchTweetScreenshot(
      { id: '20', theme: 'dark' },
      { request, sizeOf }
    )

    expect(request).toHaveBeenCalledTimes(1)
    expect(request).toHaveBeenCalledWith(embedUrlOf('20', 'dark'), {
      screenshot: { element: 'article' },
      meta: false,
      viewport: { width: 550, height: 800, deviceScaleFactor: 2 },
      data: { post: { evaluate: CARD_TEXT } }
    })
    expect(REQUEST_OPTIONS.apiKey).toBeUndefined()
    expect(sizeOf).toHaveBeenCalledWith(IMAGE)
    expect(result).toMatchObject({ found: true, width: 1096, height: 446 })
  })

  test('reports a deleted post when the capture is the blank viewport', async () => {
    const request = async () => ({
      data: { post: null, screenshot: { url: IMAGE } }
    })
    const sizeOf = async () => ({ width: 1100, height: 1600 })

    expect(
      await fetchTweetScreenshot(
        { id: '1', theme: 'light' },
        { request, sizeOf }
      )
    ).toEqual({ id: '1', theme: 'light', found: false })
  })

  test('shows a live post whose card text was read too early', async () => {
    const request = async () => ({
      data: { post: null, screenshot: { url: IMAGE } }
    })
    const sizeOf = async () => ({ width: 1096, height: 1100 })

    expect(
      await fetchTweetScreenshot(
        { id: '9', theme: 'dark' },
        { request, sizeOf }
      )
    ).toMatchObject({ found: true, image: IMAGE, handle: null })
  })

  test('lets an API failure reach the caller', async () => {
    const request = async () => {
      throw Object.assign(new Error('rate'), { code: 'ERATE' })
    }
    await expect(
      fetchTweetScreenshot({ id: '20', theme: 'light' }, { request })
    ).rejects.toMatchObject({ code: 'ERATE' })
  })
})

describe('file naming', () => {
  test('names the file after the handle, the id and the theme', () => {
    expect(
      screenshotFilename({ handle: '@NASA', id: '20', theme: 'dark' })
    ).toBe('nasa-20-dark.png')
    expect(screenshotFilename({ handle: null, id: '20', theme: 'light' })).toBe(
      'post-20-light.png'
    )
  })

  test('describes the image for assistive technology', () => {
    expect(screenshotAlt({ name: 'NASA', handle: '@NASA' })).toBe(
      'Screenshot of a post by NASA (@NASA) on X'
    )
    expect(screenshotAlt({ name: null, handle: null })).toBe(
      'Screenshot of a post on X'
    )
  })
})

describe('downloadScreenshot', () => {
  test('saves the original PNG, bypassing the cached preview', async () => {
    const blob = new Blob(['png'], { type: 'image/png' })
    const fetcher = vi.fn(async () => ({ ok: true, blob: async () => blob }))
    const save = vi.fn()

    await downloadScreenshot(IMAGE, 'nasa-20-dark.png', { fetcher, save })

    expect(fetcher).toHaveBeenCalledWith(IMAGE, { cache: 'no-store' })
    expect(save).toHaveBeenCalledWith(blob, 'nasa-20-dark.png')
  })

  test('redraws as PNG when the CDN answers with another format', async () => {
    const webp = new Blob(['webp'], { type: 'image/webp' })
    const png = new Blob(['png'], { type: 'image/png' })
    const redraw = vi.fn(async () => png)

    expect(await toPng(webp, { redraw })).toBe(png)
    expect(redraw).toHaveBeenCalledWith(webp)
    expect(await toPng(png, { redraw })).toBe(png)
    expect(redraw).toHaveBeenCalledTimes(1)
  })

  test('fails without saving when the image does not load', async () => {
    const fetcher = async () => ({ ok: false, status: 404 })
    const save = vi.fn()

    await expect(
      downloadScreenshot(IMAGE, 'a.png', { fetcher, save })
    ).rejects.toThrow('404')
    expect(save).not.toHaveBeenCalled()
  })
})
