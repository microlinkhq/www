import { createRequire } from 'node:module'
import { runInNewContext } from 'node:vm'
import { gunzipSync } from 'node:zlib'
import { afterEach, describe, expect, test, vi } from 'vitest'

import {
  FORMAT_OPTIONS,
  SCALE_OPTIONS
} from '../../../src/components/pages/html-to-image/shared'
import microlink from '../../../src/helpers/microlink'
import {
  DEFAULT_OPTIONS,
  MAX_FIT_HEIGHT,
  MAX_REQUEST_URL_LENGTH,
  FORMATS,
  RENDER_FAILED_CODE,
  RENDER_FUNCTION,
  RENDER_URL,
  SCALES,
  SIZE_LIMITS,
  TOO_LARGE_CODE,
  compressHtml,
  imageFilename,
  renderHtml,
  toQuery,
  toRenderOptions
} from '../../../src/helpers/html-to-image'

const HTML = '<h1 style="font-family: Georgia">Ünïcode ✓ card</h1>'
const PIXELS = 'iVBORw0KGgo'

const decompress = source =>
  gunzipSync(Buffer.from(source, 'base64url')).toString()

const fulfilled = value => ({
  data: { function: { isFulfilled: true, value } }
})

const incompressible = length =>
  Array.from({ length }, (_, index) =>
    String.fromCharCode(0x4e00 + ((index * 7919) % 20000))
  ).join('')

afterEach(() => {
  vi.restoreAllMocks()
})

describe('compressHtml', () => {
  test('round-trips through the gunzip the render function runs', async () => {
    expect(decompress(await compressHtml(HTML))).toBe(HTML)
  })

  test('produces URL-safe base64 with no padding', async () => {
    expect(await compressHtml(incompressible(3000))).toMatch(/^[\w-]+$/)
  })

  test('shrinks repetitive markup', async () => {
    const markup = '<p class="row">Hello world</p>'.repeat(500)
    expect((await compressHtml(markup)).length).toBeLessThan(markup.length / 10)
  })
})

describe('toRenderOptions', () => {
  test('defaults to an Open Graph sized PNG at 2x', () => {
    expect(toRenderOptions()).toEqual({
      width: 1200,
      height: 630,
      scale: 2,
      format: 'png',
      fullPage: false
    })
  })

  test('clamps sizes and rejects unknown scale and format', () => {
    expect(
      toRenderOptions({
        width: 99999,
        height: -5,
        scale: 7,
        format: 'gif',
        fullPage: 1
      })
    ).toEqual({
      width: SIZE_LIMITS.max,
      height: SIZE_LIMITS.min,
      scale: DEFAULT_OPTIONS.scale,
      format: DEFAULT_OPTIONS.format,
      fullPage: true
    })
  })

  test('reads numbers typed into inputs', () => {
    expect(toRenderOptions({ width: '640', scale: '1' })).toMatchObject({
      width: 640,
      scale: 1
    })
  })

  test('a size that is not a number uses the minimum', () => {
    expect(toRenderOptions({ width: 'wide', height: 'tall' })).toMatchObject({
      width: SIZE_LIMITS.min,
      height: SIZE_LIMITS.min
    })
  })

  test('keeps webp as a render format', () => {
    expect(toRenderOptions({ format: 'webp' }).format).toBe('webp')
  })

  test('every density and format in the menu is accepted, including the defaults', () => {
    expect(SCALES).toEqual(SCALE_OPTIONS.map(option => option.value))
    expect(FORMATS).toEqual(FORMAT_OPTIONS.map(option => option.value))
  })
})

describe('toQuery', () => {
  test('never sends the markup under the reserved html name', () => {
    const query = toQuery('abc', {})
    expect(query).not.toHaveProperty('html')
    expect(query).toMatchObject({ source: 'abc', meta: false })
  })

  test('the render function reads every option the query sends', () => {
    const params = RENDER_FUNCTION.match(/^async \(\{ ([^}]+) \}\)/)[1]
      .split(', ')
      .filter(name => name !== 'page')
    const sent = Object.keys(toQuery('abc', {})).filter(
      key => key !== 'function' && key !== 'meta'
    )
    expect(params.sort()).toEqual(sent.sort())
  })
})

describe('renderHtml', () => {
  test('returns the image as a data URL sized by the scale', async () => {
    const request = vi
      .spyOn(microlink, 'request')
      .mockResolvedValue(fulfilled(PIXELS))
    const image = await renderHtml(HTML, { format: 'jpeg', scale: 2 })
    expect(image).toEqual({
      src: `data:image/jpeg;base64,${PIXELS}`,
      format: 'jpeg',
      width: 2400,
      height: 1260
    })
    const [url, query] = request.mock.calls[0]
    expect(url).toBe(RENDER_URL)
    expect(decompress(query.source)).toBe(HTML)
  })

  test.each([
    ['png', 'image/png'],
    ['webp', 'image/webp']
  ])('returns a %s data URL', async (format, mime) => {
    vi.spyOn(microlink, 'request').mockResolvedValue(fulfilled(PIXELS))
    expect(await renderHtml(HTML, { format })).toMatchObject({
      src: `data:${mime};base64,${PIXELS}`,
      format
    })
  })

  test('a full page image has no fixed height', async () => {
    vi.spyOn(microlink, 'request').mockResolvedValue(fulfilled(PIXELS))
    expect(await renderHtml(HTML, { fullPage: true })).toMatchObject({
      height: null
    })
  })

  test('refuses HTML whose request would pass the URL limit', async () => {
    const request = vi.spyOn(microlink, 'request')
    const error = await renderHtml(incompressible(6000)).catch(err => err)
    expect(error.code).toBe(TOO_LARGE_CODE)
    expect(request).not.toHaveBeenCalled()
  })

  test('sends HTML that fits under the URL limit', async () => {
    vi.spyOn(microlink, 'request').mockResolvedValue(fulfilled(PIXELS))
    const markup = '<p>Hello</p>'.repeat(2000)
    const query = toQuery(await compressHtml(markup), {})
    expect(microlink.apiUrl(RENDER_URL, query).length).toBeLessThanOrEqual(
      MAX_REQUEST_URL_LENGTH
    )
    await expect(renderHtml(markup)).resolves.toMatchObject({ format: 'png' })
  })

  test('surfaces the function error message', async () => {
    vi.spyOn(microlink, 'request').mockResolvedValue({
      data: {
        function: {
          isFulfilled: false,
          value: {
            name: 'TimeoutError',
            message: 'Function exceeded the 10s free plan timeout.'
          }
        }
      }
    })
    const error = await renderHtml(HTML).catch(err => err)
    expect(error).toMatchObject({
      code: RENDER_FAILED_CODE,
      message: 'Function exceeded the 10s free plan timeout.'
    })
  })

  test('a missing function result is a render failure', async () => {
    vi.spyOn(microlink, 'request').mockResolvedValue({ data: {} })
    const error = await renderHtml(HTML).catch(err => err)
    expect(error.code).toBe(RENDER_FAILED_CODE)
    expect(error.message).toBe('The HTML could not be rendered.')
  })

  test('a rejected function with a string value is not an image', async () => {
    vi.spyOn(microlink, 'request').mockResolvedValue({
      data: { function: { isFulfilled: false, value: 'not-an-image' } }
    })
    const error = await renderHtml(HTML).catch(err => err)
    expect(error.code).toBe(RENDER_FAILED_CODE)
    expect(error.message).toBe('The HTML could not be rendered.')
  })

  test('an empty function error message uses the fallback', async () => {
    vi.spyOn(microlink, 'request').mockResolvedValue({
      data: { function: { isFulfilled: false, value: { message: '' } } }
    })
    const error = await renderHtml(HTML).catch(err => err)
    expect(error.message).toBe('The HTML could not be rendered.')
  })
})

describe('RENDER_FUNCTION', () => {
  const run = async (params, measurement = {}) => {
    const render = runInNewContext(`(${RENDER_FUNCTION})`, {
      require: createRequire(import.meta.url),
      Buffer,
      document: globalThis.document,
      window: globalThis.window,
      getComputedStyle: globalThis.getComputedStyle
    })
    const calls = { viewports: [], evaluations: 0 }
    const page = {
      setViewport: viewport => {
        calls.viewport = viewport
        calls.viewports.push(viewport)
      },
      setContent: html => (calls.html = html),
      evaluate: fn => {
        calls.evaluations += 1
        if (calls.evaluations === 1) return undefined
        if (measurement.live) return fn()
        return 'height' in measurement ? measurement.height : 180
      },
      screenshot: options => (calls.screenshot = options)
    }
    await render({
      ...toQuery(await compressHtml(HTML), {}),
      ...params,
      page
    })
    return calls
  }

  test.each([true, 'true'])(
    'fit height clips the capture to the content when fullPage is %j',
    async fullPage => {
      const { screenshot, html } = await run({ fullPage })
      expect(screenshot).toMatchObject({
        fullPage: false,
        captureBeyondViewport: true,
        clip: { x: 0, y: 0, width: 1200, height: 180 }
      })
      expect(html).toBe(HTML)
    }
  )

  test.each([false, 'false', undefined])(
    'keeps the fixed height when fullPage is %j',
    async fullPage => {
      const { screenshot, viewports, evaluations } = await run({ fullPage })
      expect(screenshot.fullPage).toBe(false)
      expect(screenshot.clip).toBeUndefined()
      expect(viewports).toHaveLength(1)
      expect(evaluations).toBe(1)
    }
  )

  test('fit height measures once and never resizes the viewport, so vh cannot chase it', async () => {
    const { viewports, evaluations, screenshot } = await run(
      { fullPage: true },
      { height: 4000 }
    )
    expect(viewports).toHaveLength(1)
    expect(viewports[0].height).toBe(630)
    expect(evaluations).toBe(2)
    expect(screenshot.clip.height).toBe(4000)
  })

  test('a missing or empty measurement still clips one pixel', async () => {
    for (const height of [undefined, 0, -20, 'nope']) {
      expect(
        (await run({ fullPage: true }, { height })).screenshot.clip.height
      ).toBe(1)
    }
  })

  test('a fractional measurement rounds up so the last row is kept', async () => {
    expect(
      (await run({ fullPage: true }, { height: 240.2 })).screenshot.clip.height
    ).toBe(241)
  })

  test('fit height stops at MAX_FIT_HEIGHT', async () => {
    const { screenshot } = await run({ fullPage: true }, { height: 50000 })
    expect(screenshot.clip.height).toBe(MAX_FIT_HEIGHT)
  })

  test('the fit includes the body, nested elements, and bottom margin, not scripts or styles', async () => {
    const body = {
      tagName: 'BODY',
      parentElement: null,
      getBoundingClientRect: () => ({ bottom: 36 })
    }
    const nested = {
      tagName: 'SPAN',
      parentElement: body,
      getBoundingClientRect: () => ({ bottom: 120 })
    }
    const script = {
      tagName: 'SCRIPT',
      parentElement: body,
      getBoundingClientRect: () => ({ bottom: 500 })
    }
    const style = {
      tagName: 'STYLE',
      parentElement: body,
      getBoundingClientRect: () => ({ bottom: 600 })
    }
    body.querySelectorAll = () => [nested, script, style]
    vi.stubGlobal('document', { body })
    vi.stubGlobal('window', { scrollY: 0 })
    vi.stubGlobal('getComputedStyle', node => ({
      marginBottom: node === nested ? '10' : '0',
      overflow: 'visible',
      overflowY: 'visible'
    }))
    const { screenshot } = await run({ fullPage: true }, { live: true })
    expect(screenshot.clip.height).toBe(130)
  })

  test.each(['hidden', 'scroll', 'auto', 'clip'])(
    'content clipped by an ancestor with overflow %s does not extend the page',
    async overflowValue => {
      const body = {
        tagName: 'BODY',
        parentElement: null,
        getBoundingClientRect: () => ({ bottom: 36 })
      }
      const frame = {
        tagName: 'DIV',
        parentElement: body,
        getBoundingClientRect: () => ({ bottom: 80 })
      }
      const clipped = {
        tagName: 'SPAN',
        parentElement: frame,
        getBoundingClientRect: () => ({ bottom: 200 })
      }
      body.querySelectorAll = () => [frame, clipped]
      vi.stubGlobal('document', { body })
      vi.stubGlobal('window', { scrollY: 0 })
      vi.stubGlobal('getComputedStyle', node => ({
        marginBottom: '0',
        overflow: node === frame ? overflowValue : 'visible',
        overflowY: 'visible'
      }))
      const { screenshot } = await run({ fullPage: true }, { live: true })
      expect(screenshot.clip.height).toBe(80)
    }
  )

  test('reads numeric options sent as strings', async () => {
    const { viewport } = await run({ width: '640', height: '400', scale: '2' })
    expect(viewport).toEqual({ width: 640, height: 400, deviceScaleFactor: 2 })
  })
})

test('a render cancelled while compressing never reaches the API', async () => {
  const request = vi.spyOn(microlink, 'request')
  const controller = new AbortController()
  const pending = renderHtml(HTML, {}, { signal: controller.signal })
  controller.abort()
  await expect(pending).rejects.toMatchObject({ name: 'AbortError' })
  expect(request).not.toHaveBeenCalled()
})

test('the download keeps the format as its extension', () => {
  expect(imageFilename('png')).toBe('html-to-image.png')
  expect(imageFilename('jpeg')).toBe('html-to-image.jpg')
  expect(imageFilename('webp')).toBe('html-to-image.webp')
})
