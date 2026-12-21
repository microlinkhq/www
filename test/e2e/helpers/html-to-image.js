import { describe, expect, test } from 'vitest'

import {
  MAX_REQUEST_URL_LENGTH,
  RENDER_URL,
  buildRender
} from '../../../src/helpers/html-to-image'

const API_KEY = process.env.MICROLINK_API_KEY
const RENDER_PAGE_ORIGIN = process.env.RENDER_PAGE_ORIGIN
const FREE_ENDPOINT = process.env.HTML_TO_IMAGE_FREE === '1'
const API_ORIGIN = 'https://api.microlink.io'
const PRO_ORIGIN = 'https://pro.microlink.io'
const TEST_TIMEOUT = 60_000
const PNG_SIGNATURE = '89504e470d0a1a0a'
const JPEG_SIGNATURE = 'ffd8ff'

const STANDARDS_MODE = '<!doctype html>'

const SCRIPTED_HTML = `${STANDARDS_MODE}<body style="margin:0"><div id="x" style="height:10px;background:#000"></div><script>document.getElementById("x").style.height="150px"</script></body>`

const block = name => `<div style="height:{{${name}}}px;background:#000"></div>`

const STACKED_HTML = `${STANDARDS_MODE}<body style="margin:0">${block(
  'top'
)}${block('bottom')}</body>`

const onRenderPage = url => {
  if (!RENDER_PAGE_ORIGIN) return url
  const api = new URL(url)
  const target = new URL(api.searchParams.get('url'))
  const page = new URL(RENDER_URL)
  target.protocol = new URL(RENDER_PAGE_ORIGIN).protocol
  target.host = new URL(RENDER_PAGE_ORIGIN).host
  target.pathname = page.pathname
  api.searchParams.set('url', target.toString())
  return api.toString()
}

const fetchImage = async (url, { keyless = false } = {}) => {
  const response = keyless
    ? await fetch(onRenderPage(url))
    : await fetch(onRenderPage(url).replace(API_ORIGIN, PRO_ORIGIN), {
      headers: { 'x-api-key': API_KEY }
    })
  expect(response.status).toBe(200)
  return Buffer.from(await response.arrayBuffer())
}

const render = async (html, options, values) => {
  const { url } = await buildRender(html, options, values)
  return fetchImage(url)
}

const pngSize = bytes => ({
  width: bytes.readUInt32BE(16),
  height: bytes.readUInt32BE(20)
})

const overrideValue = (url, name, value) => {
  const api = new URL(url)
  const target = new URL(api.searchParams.get('url'))
  target.searchParams.set(name, value)
  api.searchParams.set('url', target.toString())
  return api.toString()
}

const SMALL = { width: 320, height: 200, scale: 1, format: 'png' }
const FIT = { ...SMALL, fullPage: true }

describe.skipIf(!API_KEY)('html to image URL', () => {
  test(
    'the embed URL answers with a PNG at the requested size and density',
    async () => {
      const bytes = await render(SCRIPTED_HTML, { ...SMALL, scale: 2 })
      expect(bytes.subarray(0, 8).toString('hex')).toBe(PNG_SIGNATURE)
      expect(pngSize(bytes)).toEqual({ width: 640, height: 400 })
    },
    TEST_TIMEOUT
  )

  test(
    'inline scripts run before the capture',
    async () => {
      expect(pngSize(await render(SCRIPTED_HTML, FIT)).height).toBe(150)
    },
    TEST_TIMEOUT
  )

  test(
    'returns a JPEG when asked',
    async () => {
      const bytes = await render('<h1>JPEG</h1>', { ...SMALL, format: 'jpeg' })
      expect(bytes.subarray(0, 3).toString('hex')).toBe(JPEG_SIGNATURE)
    },
    TEST_TIMEOUT
  )

  test(
    'fills variables with the values baked into the URL',
    async () => {
      const bytes = await render(STACKED_HTML, FIT, { top: 100, bottom: 60 })
      expect(pngSize(bytes).height).toBe(160)
    },
    TEST_TIMEOUT
  )

  test(
    'a value changed in the URL renders a new image and keeps the other defaults',
    async () => {
      const { url } = await buildRender(STACKED_HTML, FIT, {
        top: 100,
        bottom: 60
      })
      const bytes = await fetchImage(overrideValue(url, 'top', '300'))
      expect(pngSize(bytes).height).toBe(360)
    },
    TEST_TIMEOUT
  )

  test(
    'a value with markup, quotes, entities, URL syntax and emoji reaches the page unchanged',
    async () => {
      const value = 'A & B <x> "q" \'s $& #1 50% +1 ü 🙂 %23 &amp;'
      const marker = `${STANDARDS_MODE}<body style="margin:0"><span id="v">{{title}}</span><script>const matches = document.getElementById('v').textContent === ${JSON.stringify(
        value
      )}; document.body.style.height = matches ? '111px' : '222px'; document.getElementById('v').style.display = 'none'</script></body>`
      const { url } = await buildRender(marker, FIT, { title: 'baked' })
      const bytes = await fetchImage(overrideValue(url, 'title', value))
      expect(pngSize(bytes).height).toBe(111)
    },
    TEST_TIMEOUT
  )

  test(
    'a value inside a style or script element reaches the CSS and the code unescaped',
    async () => {
      const html = `${STANDARDS_MODE}<style>body{margin:0;font-family:{{font}}}</style><body><script>document.body.style.height = ({{height}}) + 'px'</script></body>`
      const bytes = await render(html, FIT, {
        font: '"Open Sans", serif',
        height:
          'getComputedStyle(document.body).fontFamily === \'"Open Sans", serif\' && 1 < 2 ? 140 : 70'
      })
      expect(pngSize(bytes).height).toBe(140)
    },
    TEST_TIMEOUT
  )

  test(
    'fit height crops to the content',
    async () => {
      const tall =
        '<body style="margin:0"><div style="height:900px;background:linear-gradient(#000,#fff)"></div></body>'
      const bytes = await render(tall, FIT)
      expect(pngSize(bytes)).toEqual({ width: 320, height: 900 })
    },
    TEST_TIMEOUT
  )

  test(
    'fit height shrinks a standards mode page to its content and keeps the pixel density',
    async () => {
      const short = `${STANDARDS_MODE}<body style="margin:0"><div style="height:120px;background:#000"></div></body>`
      const bytes = await render(short, { ...FIT, scale: 2 })
      expect(pngSize(bytes)).toEqual({ width: 640, height: 240 })
    },
    TEST_TIMEOUT
  )

  test(
    'a request at the URL length limit still reaches the API',
    async () => {
      let html = ''
      let url = ''
      while (url.length < MAX_REQUEST_URL_LENGTH - 200) {
        html += `<p>${Math.random().toString(36).slice(2)}</p>`
        url = (await buildRender(html, SMALL)).url
      }
      expect(url.length).toBeLessThanOrEqual(MAX_REQUEST_URL_LENGTH)
      const bytes = await fetchImage(url)
      expect(bytes.subarray(0, 8).toString('hex')).toBe(PNG_SIGNATURE)
    },
    TEST_TIMEOUT
  )
})

describe.skipIf(!FREE_ENDPOINT)('html to image URL without an API key', () => {
  test(
    'the free endpoint renders the HTML and runs its inline scripts',
    async () => {
      const { url } = await buildRender(SCRIPTED_HTML, FIT)
      expect(new URL(url).searchParams.has('scripts')).toBe(false)
      const bytes = await fetchImage(url, { keyless: true })
      expect(bytes.subarray(0, 8).toString('hex')).toBe(PNG_SIGNATURE)
      expect(pngSize(bytes).height).toBe(150)
    },
    TEST_TIMEOUT
  )
})
