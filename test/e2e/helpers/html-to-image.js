import { describe, expect, test } from 'vitest'

import {
  MAX_REQUEST_URL_LENGTH,
  RENDER_URL,
  compressHtml,
  toQuery
} from '../../../src/helpers/html-to-image'

const API_KEY = process.env.MICROLINK_API_KEY
const ENDPOINT = 'https://pro.microlink.io'
const TEST_TIMEOUT = 60_000
const PNG_SIGNATURE = '89504e470d0a1a0a'
const JPEG_SIGNATURE = 'ffd8ff'

const SCRIPTED_HTML =
  '<body style="margin:0;background:#fff"><p id="x">static</p><script>document.getElementById("x").textContent="from script"</script></body>'

const requestUrl = query => {
  const url = new URL(ENDPOINT)
  url.searchParams.set('url', RENDER_URL)
  for (const [key, value] of Object.entries(query)) {
    url.searchParams.set(key, String(value))
  }
  return url.toString()
}

const render = async (html, options) => {
  const url = requestUrl(toQuery(await compressHtml(html), options))
  const response = await fetch(url, { headers: { 'x-api-key': API_KEY } })
  return { url, response }
}

const imageBytes = async response => {
  const { data } = await response.json()
  expect(data.function.isFulfilled).toBe(true)
  return Buffer.from(data.function.value, 'base64')
}

const pngSize = bytes => ({
  width: bytes.readUInt32BE(16),
  height: bytes.readUInt32BE(20)
})

describe.skipIf(!API_KEY)('html to image render function', () => {
  test(
    'fits the height to the content when asked for the full page',
    async () => {
      const tall =
        '<body style="margin:0"><div style="height:900px;background:linear-gradient(#000,#fff)"></div></body>'
      const { response } = await render(tall, {
        width: 320,
        height: 200,
        scale: 1,
        format: 'png',
        fullPage: true
      })
      expect(response.status).toBe(200)
      expect(pngSize(await imageBytes(response))).toEqual({
        width: 320,
        height: 900
      })
    },
    TEST_TIMEOUT
  )

  test(
    'keeps the pixel density when fitting the height to the content',
    async () => {
      const tall =
        '<body style="margin:0"><div style="height:900px;background:linear-gradient(#000,#fff)"></div></body>'
      const { response } = await render(tall, {
        width: 320,
        height: 200,
        scale: 2,
        format: 'png',
        fullPage: true
      })
      expect(response.status).toBe(200)
      expect(pngSize(await imageBytes(response))).toEqual({
        width: 640,
        height: 1800
      })
    },
    TEST_TIMEOUT
  )

  test(
    'renders compressed HTML to a PNG at the requested size and density',
    async () => {
      const { response } = await render(SCRIPTED_HTML, {
        width: 320,
        height: 200,
        scale: 2,
        format: 'png'
      })
      expect(response.status).toBe(200)
      const bytes = await imageBytes(response)
      expect(bytes.subarray(0, 8).toString('hex')).toBe(PNG_SIGNATURE)
      expect(pngSize(bytes)).toEqual({ width: 640, height: 400 })
    },
    TEST_TIMEOUT
  )

  test(
    'returns a JPEG when asked',
    async () => {
      const { response } = await render('<h1>JPEG</h1>', {
        width: 200,
        height: 120,
        scale: 1,
        format: 'jpeg'
      })
      const bytes = await imageBytes(response)
      expect(bytes.subarray(0, 3).toString('hex')).toBe(JPEG_SIGNATURE)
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
        url = requestUrl(toQuery(await compressHtml(html), {}))
      }
      expect(url.length).toBeLessThanOrEqual(MAX_REQUEST_URL_LENGTH)
      const response = await fetch(url, {
        headers: { 'x-api-key': API_KEY }
      })
      expect(response.status).not.toBe(414)
    },
    TEST_TIMEOUT
  )
})
