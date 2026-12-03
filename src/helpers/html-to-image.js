import microlink from './microlink'
import { HTML_RENDER_FAILED_CODE, HTML_TOO_LARGE_CODE } from './api-error'

export const RENDER_URL = 'https://example.com'

export const MAX_REQUEST_URL_LENGTH = 8000

export const TOO_LARGE_CODE = HTML_TOO_LARGE_CODE
export const RENDER_FAILED_CODE = HTML_RENDER_FAILED_CODE

export const MIME_TYPES = {
  png: 'image/png',
  jpeg: 'image/jpeg',
  webp: 'image/webp'
}

export const FORMATS = Object.keys(MIME_TYPES)

export const SCALES = [1, 2]

export const SIZE_LIMITS = { min: 100, max: 2000 }

export const DEFAULT_OPTIONS = {
  width: 1200,
  height: 630,
  scale: 2,
  format: 'png',
  fullPage: false
}

export const RENDER_FUNCTION = `async ({ page, source, width, height, scale, format, fullPage }) => {
  const html = require('zlib').gunzipSync(Buffer.from(source, 'base64url')).toString()
  const viewport = { width: Number(width), height: Number(height), deviceScaleFactor: Number(scale) }
  await page.setViewport(viewport)
  await page.setContent(html, { waitUntil: 'load' })
  await page.evaluate(() => document.fonts.ready)
  if (String(fullPage) === 'true') {
    const measure = () => page.evaluate(() => {
      const clipBottom = node => {
        let limit = Infinity
        let parent = node.parentElement
        while (parent) {
          const style = getComputedStyle(parent)
          const overflow = style.overflow + ' ' + style.overflowY
          if (/hidden|scroll|auto|clip/.test(overflow)) {
            limit = Math.min(limit, parent.getBoundingClientRect().bottom + window.scrollY)
          }
          parent = parent.parentElement
        }
        return limit
      }
      const nodes = [document.body, ...document.body.querySelectorAll('*')]
        .filter(node => node.tagName !== 'SCRIPT')
      const bottom = nodes.reduce((tallest, node) => {
        const rect = node.getBoundingClientRect()
        const margin = parseFloat(getComputedStyle(node).marginBottom) || 0
        const edge = rect.bottom + window.scrollY + margin
        return Math.max(tallest, Math.min(edge, clipBottom(node)))
      }, 0)
      return Math.ceil(bottom)
    })
    const fitted = value => Math.min(20000, Math.max(1, Number(value) || 1))
    let contentHeight = 0
    for (let pass = 0; pass < 8; pass++) {
      const next = fitted(await measure())
      if (next === contentHeight) break
      contentHeight = next
      await page.setViewport({ ...viewport, height: contentHeight })
      if (contentHeight === 20000) break
    }
  }
  return page.screenshot({ type: format, encoding: 'base64', fullPage: false })
}`

const BASE64_CHUNK = 0x8000

const toBase64Url = bytes => {
  let binary = ''
  for (let index = 0; index < bytes.length; index += BASE64_CHUNK) {
    binary += String.fromCharCode(
      ...bytes.subarray(index, index + BASE64_CHUNK)
    )
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
}

export const compressHtml = async html => {
  const stream = new Blob([html])
    .stream()
    .pipeThrough(new CompressionStream('gzip'))
  const buffer = await new Response(stream).arrayBuffer()
  return toBase64Url(new Uint8Array(buffer))
}

const clamp = (value, { min, max }) =>
  Math.min(max, Math.max(min, Math.round(Number(value) || min)))

export const toRenderOptions = (options = {}) => {
  const merged = { ...DEFAULT_OPTIONS, ...options }
  return {
    width: clamp(merged.width, SIZE_LIMITS),
    height: clamp(merged.height, SIZE_LIMITS),
    scale: SCALES.includes(Number(merged.scale))
      ? Number(merged.scale)
      : DEFAULT_OPTIONS.scale,
    format: FORMATS.includes(merged.format)
      ? merged.format
      : DEFAULT_OPTIONS.format,
    fullPage: Boolean(merged.fullPage)
  }
}

export const toQuery = (source, options) => ({
  function: RENDER_FUNCTION,
  meta: false,
  source,
  ...toRenderOptions(options)
})

const failure = (code, message) =>
  Object.assign(new Error(message), { code, description: message })

export const tooLargeError = () =>
  failure(
    TOO_LARGE_CODE,
    'This HTML is too large to send in one request. Move big inline images or fonts to URLs and try again.'
  )

export const renderHtml = async (html, options, { signal } = {}) => {
  const query = toQuery(await compressHtml(html), options)
  signal?.throwIfAborted()
  if (microlink.apiUrl(RENDER_URL, query).length > MAX_REQUEST_URL_LENGTH) {
    throw tooLargeError()
  }
  const { data } = await microlink.request(RENDER_URL, query)
  const { isFulfilled, value } = data.function ?? {}
  if (!isFulfilled || typeof value !== 'string') {
    throw failure(
      RENDER_FAILED_CODE,
      value?.message || 'The HTML could not be rendered.'
    )
  }
  return {
    src: `data:${MIME_TYPES[query.format]};base64,${value}`,
    format: query.format,
    width: query.width * query.scale,
    height: query.fullPage ? null : query.height * query.scale
  }
}

export const imageFilename = format =>
  `html-to-image.${format === 'jpeg' ? 'jpg' : format}`
