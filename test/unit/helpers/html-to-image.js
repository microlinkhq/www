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
  FORMATS,
  MAX_FIT_HEIGHT,
  MAX_REQUEST_URL_LENGTH,
  MEASURE_CONTENT_HEIGHT,
  RENDER_FAILED_CODE,
  RENDER_FAILED_IN_PAGE,
  RENDER_URL,
  SCALES,
  SIZE_LIMITS,
  TOO_LARGE_CODE,
  activeValues,
  buildRender,
  compressHtml,
  compressPayload,
  exceedsUrlLimit,
  fillVariables,
  findVariables,
  imageFilename,
  renderHtml,
  renderTarget,
  toQuery,
  toRenderOptions
} from '../../../src/helpers/html-to-image'
import {
  FIT_PARAM,
  NETWORK_NOT_BLOCKED,
  PAYLOAD_PARAM,
  RENDER_SCRIPT
} from '../../../src/helpers/html-render-page'

const HTML = '<h1 style="font-family: Georgia">Ünïcode ✓ card</h1>'
const CARD = '<p>{{tag}}</p><h1>{{ title }}</h1><footer>{{site}}</footer>'
const SCREENSHOT = {
  url: 'https://iad.microlink.io/abc.png',
  width: 2400,
  height: 1260
}
const OBJECT_URL = 'blob:https://microlink.io/1'

const decompress = source =>
  gunzipSync(Buffer.from(source, 'base64url')).toString()

const incompressible = length =>
  Array.from({ length }, (_, index) =>
    String.fromCharCode(0x4e00 + ((index * 7919) % 20000))
  ).join('')

const pageSearch = ({ payload, fullPage }, search) => {
  const query = new URLSearchParams(search)
  if (fullPage) query.set(FIT_PARAM, '1')
  query.set(PAYLOAD_PARAM, payload)
  return `?${query}`
}

const BLOCKED_FETCH = () => Promise.reject(new TypeError('Failed to fetch'))

const OPEN_FETCH = () => Promise.resolve({ ok: true })

const runInPage = async (
  target,
  { search = '', measured = 180, images = [], fetch = BLOCKED_FETCH } = {}
) => {
  const page = {
    written: '',
    height: null,
    measured,
    listeners: {},
    observed: [],
    textContent: null
  }
  const listen = (target, event, handler) => {
    page.listeners[`${target}:${event}`] = handler
  }
  const document = {
    open: () => (page.opened = true),
    write: html => (page.written += html),
    close: () => (page.closed = true),
    addEventListener: (event, handler) => listen('document', event, handler),
    fonts: {
      addEventListener: (event, handler) => listen('fonts', event, handler)
    },
    images,
    documentElement: {
      style: {
        setProperty: (name, value, priority) =>
          (page.height = { name, value, priority })
      },
      get textContent () {
        return page.textContent
      },
      set textContent (text) {
        page.textContent = text
      }
    },
    body: {
      tagName: 'BODY',
      parentElement: null,
      querySelectorAll: () => [],
      getBoundingClientRect: () => ({ bottom: page.measured })
    }
  }
  class ResizeObserver {
    constructor (callback) {
      this.callback = callback
    }

    observe (target) {
      page.observed.push(target)
      page.resize = this.callback
    }
  }
  await runInNewContext(RENDER_SCRIPT, {
    fetch,
    ResizeObserver,
    atob,
    Blob,
    Response,
    DecompressionStream,
    URLSearchParams,
    Uint8Array,
    JSON,
    String,
    Object,
    Array,
    Promise,
    Math,
    location: { search: pageSearch(target, search) },
    document,
    window: { scrollY: 0 },
    getComputedStyle: () => ({
      marginBottom: '0',
      overflow: 'visible',
      overflowY: 'visible'
    })
  })
  return page
}

const scriptFor = async (html, values, { fullPage = false } = {}) => ({
  payload: await compressPayload(html, values),
  fullPage
})

const measure = ({ body, scrollY = 0, styleOf }) =>
  runInNewContext(`(${MEASURE_CONTENT_HEIGHT})()`, {
    document: { body },
    window: { scrollY },
    getComputedStyle: styleOf,
    Math,
    Infinity,
    parseFloat
  })

const node = (tagName, bottom, parentElement = null) => ({
  tagName,
  parentElement,
  getBoundingClientRect: () => ({ bottom })
})

const visible = () => ({
  marginBottom: '0',
  overflow: 'visible',
  overflowY: 'visible'
})

const mockScreenshot = (screenshot = SCREENSHOT) =>
  vi.spyOn(microlink, 'request').mockResolvedValue({ data: { screenshot } })

const mockDownload = ({ ok = true } = {}) => {
  const fetch = vi.fn().mockResolvedValue({
    ok,
    blob: async () => new Blob(['png'])
  })
  vi.stubGlobal('fetch', fetch)
  vi.spyOn(URL, 'createObjectURL').mockReturnValue(OBJECT_URL)
  return fetch
}

afterEach(() => {
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
})

describe('compressHtml', () => {
  test('round-trips through gunzip', async () => {
    expect(decompress(await compressHtml(HTML))).toBe(HTML)
  })

  test('produces URL-safe base64 with no padding', async () => {
    expect(await compressHtml(incompressible(3000))).toMatch(/^[\w-]+$/)
  })

  test('shrinks repetitive markup', async () => {
    const markup = '<p class="row">Hello world</p>'.repeat(500)
    expect((await compressHtml(markup)).length).toBeLessThan(markup.length / 10)
  })

  test('the payload carries the HTML and its default values', async () => {
    const payload = await compressPayload(CARD, { title: 'Hi' })
    expect(JSON.parse(decompress(payload))).toEqual([CARD, { title: 'Hi' }])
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

  test('webp falls back to PNG, since the screenshot API cannot encode it', () => {
    expect(toRenderOptions({ format: 'webp' }).format).toBe('png')
  })

  test('every density and format in the menu is accepted, including the defaults', () => {
    expect(SCALES).toEqual(SCALE_OPTIONS.map(option => option.value))
    expect(FORMATS).toEqual(FORMAT_OPTIONS.map(option => option.value))
  })
})

describe('variables', () => {
  test('finds each placeholder once, in order, with or without inner spaces', () => {
    expect(findVariables(`${CARD}{{tag}}{{read-time}}`)).toEqual([
      'tag',
      'title',
      'site',
      'read-time'
    ])
  })

  test('ignores braces that are not a placeholder name', () => {
    expect(findVariables('{{}} {{1st}} {{a b}} { {x} } {{ok}}')).toEqual(['ok'])
  })

  test('a name may start with an underscore and hold digits, underscores and dashes', () => {
    expect(findVariables('{{_id}} {{line2}} {{first_name}} {{h-1}}')).toEqual([
      '_id',
      'line2',
      'first_name',
      'h-1'
    ])
  })

  test('active values keep only placeholders in the HTML with a value', () => {
    expect(
      activeValues(CARD, { title: 'Hi', tag: '', gone: 'x', site: 7 })
    ).toEqual({ title: 'Hi', tag: '', site: '7' })
  })

  test('inherited object keys are never values', () => {
    expect(activeValues('{{constructor}}', {})).toEqual({})
    expect(fillVariables('{{constructor}}', {})).toBe('{{constructor}}')
  })

  test('fills values as text, so markup in a value cannot inject HTML', () => {
    expect(
      fillVariables('<h1>{{title}}</h1>', { title: '<b>Tom & "J"\'s</b>' })
    ).toBe('<h1>&#60;b&#62;Tom &#38; &#34;J&#34;&#39;s&#60;/b&#62;</h1>')
  })

  test.each([
    'script',
    'style',
    'xmp',
    'iframe',
    'noembed',
    'noframes',
    'noscript',
    'plaintext'
  ])(
    'a value inside <%s> is written as it is, since that element never decodes entities, but its attributes still escape',
    element => {
      const html = `<${element} data-x="a>{{v}}">a({{v}})</${element.toUpperCase()} ><p>{{v}}</p>`
      expect(fillVariables(html, { v: '"x" & y' })).toBe(
        `<${element} data-x="a>&#34;x&#34; &#38; y">a("x" & y)</${element.toUpperCase()} ><p>&#34;x&#34; &#38; y</p>`
      )
    }
  )

  test('raw text runs to the end when its element never closes, and inside a comment', () => {
    expect(fillVariables('<style>a{b:{{v}}}', { v: '"x"' })).toBe(
      '<style>a{b:"x"}'
    )
    expect(fillVariables('<!-- {{v}} --><p>{{v}}</p>', { v: '&' })).toBe(
      '<!-- & --><p>&#38;</p>'
    )
    expect(fillVariables('<p>{{v}}</p><!-- {{v}}', { v: '&' })).toBe(
      '<p>&#38;</p><!-- &'
    )
  })

  test('an element whose name only starts like a raw text element is escaped', () => {
    expect(
      fillVariables(
        '<style-guide>{{v}}</style-guide><scripts>{{v}}</scripts>',
        {
          v: '&'
        }
      )
    ).toBe('<style-guide>&#38;</style-guide><scripts>&#38;</scripts>')
  })

  test('a comment marker inside a quoted attribute is attribute text, not a comment', () => {
    expect(
      fillVariables('<div title="<!-- a" data-y=\'<style>\'>{{v}}</div>', {
        v: '<b>'
      })
    ).toBe('<div title="<!-- a" data-y=\'<style>\'>&#60;b&#62;</div>')
  })

  test.each(['textarea', 'title'])(
    'inside <%s> a comment or style marker is text, so values still escape',
    element => {
      expect(
        fillVariables(
          `<${element}><!-- <style>{{v}}</${element}><p>{{v}}</p>`,
          { v: '<b>' }
        )
      ).toBe(
        `<${element}><!-- <style>&#60;b&#62;</${element}><p>&#60;b&#62;</p>`
      )
    }
  )

  test('text after a closed textarea is parsed again, so a style after it stays raw', () => {
    expect(
      fillVariables('<textarea>{{v}}</textarea><style>{{v}}</style>', {
        v: '&'
      })
    ).toBe('<textarea>&#38;</textarea><style>&</style>')
  })

  test('a < that does not start a tag is text, so a style after it stays raw', () => {
    expect(fillVariables('1 < 2 <style>{{v}}</style>', { v: '&' })).toBe(
      '1 < 2 <style>&</style>'
    )
  })

  test('raw text ends only at its own closing tag', () => {
    expect(
      fillVariables("<script>x = '</style>{{v}}'</script><p>{{v}}</p>", {
        v: '&'
      })
    ).toBe("<script>x = '</style>&'</script><p>&#38;</p>")
  })

  test('a placeholder in raw text without a value stays visible', () => {
    expect(fillVariables('<style>{{v}}</style>', {})).toBe(
      '<style>{{v}}</style>'
    )
  })

  test('an empty value renders empty, the same as an empty value in the URL', () => {
    expect(
      fillVariables('<p>{{tag}}</p>', activeValues('{{tag}}', { tag: '' }))
    ).toBe('<p></p>')
  })

  test('a placeholder without a value stays visible', () => {
    expect(fillVariables(CARD, { title: 'Hi' })).toBe(
      '<p>{{tag}}</p><h1>Hi</h1><footer>{{site}}</footer>'
    )
  })

  test('the target URL carries the values, then the fit flag, then the payload', () => {
    expect(renderTarget('abc')).toBe(`${RENDER_URL}?html.gz=abc`)
    expect(renderTarget('abc', { title: 'A & B', tag: 'café' })).toBe(
      `${RENDER_URL}?title=A+%26+B&tag=caf%C3%A9&html.gz=abc`
    )
    expect(renderTarget('abc', {}, { fullPage: true })).toBe(
      `${RENDER_URL}?html.fit=1&html.gz=abc`
    )
  })

  test('no placeholder can be named like the payload or the fit flag', () => {
    for (const name of [PAYLOAD_PARAM, FIT_PARAM]) {
      expect(findVariables(`{{${name}}}`)).toEqual([])
    }
  })
})

describe('the page script', () => {
  test('parses as JavaScript', () => {
    expect(() => runInNewContext(`() => ${RENDER_SCRIPT}`)).not.toThrow()
  })

  test('renders nothing when the page can reach the network, so a lifted CSP never runs caller code with it', async () => {
    const page = await runInPage(await scriptFor(CARD, {}), {
      fetch: OPEN_FETCH
    })
    expect(page.opened).toBeUndefined()
    expect(page.written).toBe('')
    expect(page.textContent).toBe(
      `${RENDER_FAILED_IN_PAGE}${NETWORK_NOT_BLOCKED}`
    )
  })

  test('writes the whole document, so doctype, body attributes and scripts survive', async () => {
    const html =
      '<!doctype html><body class="dark"><script>run()</script></body>'
    const page = await runInPage(await scriptFor(html, {}))
    expect(page).toMatchObject({ opened: true, closed: true, written: html })
  })

  test('the URL wins over the baked defaults, which win over the placeholder', async () => {
    const page = await runInPage(
      await scriptFor(CARD, { title: 'Default', tag: 'Blog' }),
      { search: '?title=From+the+URL' }
    )
    expect(page.written).toBe(
      '<p>Blog</p><h1>From the URL</h1><footer>{{site}}</footer>'
    )
  })

  test('an empty value in the URL renders empty, not the default', async () => {
    const page = await runInPage(await scriptFor(CARD, { tag: 'Blog' }), {
      search: '?tag='
    })
    expect(page.written).toContain('<p></p>')
  })

  test.each([
    ['plain text', { title: 'Hello' }, ''],
    [
      'a value inside a style element',
      {},
      `?title=${encodeURIComponent('"Inter" & co')}`
    ],
    ['a value inside a comment', { title: '<i>' }, ''],
    [
      'markup in a value',
      {},
      `?title=${encodeURIComponent('<b>x</b> & "y" it\'s')}`
    ],
    ['a missing value', {}, ''],
    ['an inherited key', {}, '?other=1']
  ])('fills %s exactly like the live preview', async (_, defaults, search) => {
    const html =
      '<STYLE data-t="{{title}}">h1{font-family:{{title}}}</style><h1>{{title}}</h1><!-- {{title}} --><div title="<!--">{{title}}</div><textarea><!-- {{title}}</textarea><i>{{constructor}}</i>'
    const page = await runInPage(await scriptFor(html, defaults), { search })
    const fromUrl = Object.fromEntries(new URLSearchParams(search))
    expect(page.written).toBe(fillVariables(html, { ...defaults, ...fromUrl }))
  })

  test('fit height pins the root to the measured content height', async () => {
    const page = await runInPage(
      await scriptFor(CARD, {}, { fullPage: true }),
      {
        measured: 240.2
      }
    )
    expect(page.height).toEqual({
      name: 'height',
      value: '241px',
      priority: 'important'
    })
  })

  test('fit height follows content that grows after an image or font loads', async () => {
    const page = await runInPage(
      await scriptFor(CARD, {}, { fullPage: true }),
      {
        measured: 40
      }
    )
    expect(page.height.value).toBe('40px')
    expect(page.observed).toHaveLength(1)
    page.measured = 140
    page.listeners['document:load']()
    expect(page.height.value).toBe('140px')
    page.measured = 150
    page.listeners['fonts:loadingdone']()
    expect(page.height.value).toBe('150px')
    page.measured = 160
    page.resize()
    expect(page.height.value).toBe('160px')
  })

  test('never waits on images or fonts, so the API capture is never ahead of the script', async () => {
    const image = { loading: 'lazy' }
    const page = await runInPage(
      await scriptFor(CARD, {}, { fullPage: true }),
      {
        images: [image]
      }
    )
    expect(image.loading).toBe('eager')
    expect(page.height.value).toBe('180px')
    expect(RENDER_SCRIPT).not.toMatch(/fonts\.ready|\.decode\(/)
  })

  test('a payload that cannot be read renders a visible error instead of the blank page', async () => {
    const page = await runInPage({ payload: 'bm90LWd6aXA', fullPage: false })
    expect(page.written).toBe('')
    expect(page.textContent).toMatch(new RegExp(`^${RENDER_FAILED_IN_PAGE}`))
  })

  test('a fixed size never touches the root height', async () => {
    const page = await runInPage(await scriptFor(CARD, {}))
    expect(page.height).toBeNull()
  })
})

describe('MEASURE_CONTENT_HEIGHT', () => {
  test('includes the body, nested elements, and bottom margin, not scripts or styles', () => {
    const body = node('BODY', 36)
    const nested = node('SPAN', 120, body)
    body.querySelectorAll = () => [
      nested,
      node('SCRIPT', 500, body),
      node('STYLE', 600, body)
    ]
    const styleOf = target => ({
      ...visible(),
      marginBottom: target === nested ? '10' : '0'
    })
    expect(measure({ body, styleOf })).toBe(130)
  })

  test.each(['hidden', 'scroll', 'auto', 'clip'])(
    'content clipped by an ancestor with overflow %s does not extend the page',
    overflowValue => {
      const body = node('BODY', 36)
      const frame = node('DIV', 80, body)
      body.querySelectorAll = () => [frame, node('SPAN', 200, frame)]
      const styleOf = target => ({
        ...visible(),
        overflow: target === frame ? overflowValue : 'visible'
      })
      expect(measure({ body, styleOf })).toBe(80)
    }
  )

  test('rounds up, never goes below one pixel and stops at MAX_FIT_HEIGHT', () => {
    const at = bottom => {
      const body = node('BODY', bottom)
      body.querySelectorAll = () => []
      return measure({ body, styleOf: visible })
    }
    expect(at(240.2)).toBe(241)
    expect(at(0)).toBe(1)
    expect(at(-20)).toBe(1)
    expect(at(50000)).toBe(MAX_FIT_HEIGHT)
  })
})

describe('toQuery', () => {
  test('sets the viewport, density and format, with adblock off so no element is hidden', () => {
    const query = toQuery({ width: 640, height: 400, scale: 1 })
    expect(query).toMatchObject({
      meta: false,
      adblock: false,
      viewport: { width: 640, height: 400, deviceScaleFactor: 1 },
      screenshot: { type: 'png' }
    })
    expect(query).not.toHaveProperty('html')
    expect(query).not.toHaveProperty('function')
    expect(query).not.toHaveProperty('scripts')
    expect(query).not.toHaveProperty('modules')
  })

  test('fit height captures the root element instead of the viewport', () => {
    expect(toQuery({ fullPage: true }).screenshot).toEqual({
      type: 'png',
      element: 'html'
    })
    expect(toQuery({ fullPage: false }).screenshot).toEqual({
      type: 'png'
    })
  })

  test('fit height reaches the render page through the target', async () => {
    const fitOf = async fullPage => {
      const { target } = await buildRender(CARD, { fullPage })
      return new URL(target).searchParams.get(FIT_PARAM)
    }
    expect(await fitOf(true)).toBe('1')
    expect(await fitOf(false)).toBeNull()
  })

  test('the target never contains a raw script tag, which the API firewall blocks', async () => {
    const { target } = await buildRender('<script>x()</script>', {})
    expect(target).not.toMatch(/<script/i)
  })
})

describe('buildRender', () => {
  test('the image URL is a keyless embed GET with the values in its url', async () => {
    const { url, target } = await buildRender(CARD, {}, { title: 'Hi' })
    const api = new URL(url)
    expect(api.origin).toBe('https://api.microlink.io')
    expect(target).toMatch(
      new RegExp(`^${RENDER_URL}\\?title=Hi&html\\.gz=[\\w-]+$`)
    )
    expect(api.searchParams.get('url')).toBe(target)
    expect(api.searchParams.get('embed')).toBe('screenshot.url')
    expect(api.searchParams.has('apiKey')).toBe(false)
  })

  test('only values of placeholders still in the HTML reach the URL and the defaults', async () => {
    const { query, target } = await buildRender(
      '<h1>{{title}}</h1>',
      {},
      { title: 'Hi', removed: 'x', empty: '' }
    )
    const search = new URL(target).searchParams
    expect([...search.keys()]).toEqual(['title', PAYLOAD_PARAM])
    expect(search.get('title')).toBe('Hi')
    expect(JSON.parse(decompress(search.get(PAYLOAD_PARAM)))[1]).toEqual({
      title: 'Hi'
    })
    expect(query).not.toHaveProperty('scripts')
  })
})

describe('renderHtml', () => {
  test('requests the screenshot without embed and downloads it as a blob', async () => {
    const request = mockScreenshot()
    const fetch = mockDownload()
    const image = await renderHtml(CARD, { format: 'jpeg' }, { title: 'Hi' })
    expect(image).toMatchObject({
      src: OBJECT_URL,
      format: 'jpeg',
      width: SCREENSHOT.width,
      height: SCREENSHOT.height
    })
    const [target, query] = request.mock.calls[0]
    expect(new URL(target).searchParams.get('title')).toBe('Hi')
    expect(target.startsWith(`${RENDER_URL}?`)).toBe(true)
    expect(query).not.toHaveProperty('embed')
    expect(fetch.mock.calls[0][0]).toBe(SCREENSHOT.url)
  })

  test('refuses HTML whose URL would pass the limit', async () => {
    const request = vi.spyOn(microlink, 'request')
    const error = await renderHtml(incompressible(6000), {}).catch(err => err)
    expect(error.code).toBe(TOO_LARGE_CODE)
    expect(request).not.toHaveBeenCalled()
  })

  test('a URL exactly at the limit still fits, one character more does not', () => {
    expect(exceedsUrlLimit('x'.repeat(MAX_REQUEST_URL_LENGTH))).toBe(false)
    expect(exceedsUrlLimit('x'.repeat(MAX_REQUEST_URL_LENGTH + 1))).toBe(true)
  })

  test('sends HTML that fits under the URL limit', async () => {
    mockScreenshot()
    mockDownload()
    const markup = '<p>Hello</p>'.repeat(2000)
    const { url } = await buildRender(markup, {})
    expect(exceedsUrlLimit(url)).toBe(false)
    expect(url.length).toBeLessThanOrEqual(MAX_REQUEST_URL_LENGTH)
    await expect(renderHtml(markup, {})).resolves.toMatchObject({
      format: 'png'
    })
  })

  test('a reply without a screenshot is a render failure', async () => {
    mockScreenshot(null)
    const download = mockDownload()
    const error = await renderHtml(HTML, {}).catch(err => err)
    expect(download).not.toHaveBeenCalled()
    expect(error).toMatchObject({
      code: RENDER_FAILED_CODE,
      message: 'The HTML could not be rendered.'
    })
  })

  test('a screenshot that cannot be downloaded is a render failure', async () => {
    mockScreenshot()
    mockDownload({ ok: false })
    const error = await renderHtml(HTML, {}).catch(err => err)
    expect(error.code).toBe(RENDER_FAILED_CODE)
  })

  test('a render cancelled while compressing never reaches the API', async () => {
    const request = vi.spyOn(microlink, 'request')
    const controller = new AbortController()
    const pending = renderHtml(HTML, {}, {}, { signal: controller.signal })
    controller.abort()
    await expect(pending).rejects.toMatchObject({ name: 'AbortError' })
    expect(request).not.toHaveBeenCalled()
  })
})

test('the download keeps the format as its extension', () => {
  expect(imageFilename('png')).toBe('html-to-image.png')
  expect(imageFilename('jpeg')).toBe('html-to-image.jpg')
})
