import microlink from './microlink'
import { HTML_RENDER_FAILED_CODE, HTML_TOO_LARGE_CODE } from './api-error'
import {
  FILL_PATTERN,
  FIT_PARAM,
  PAYLOAD_PARAM,
  VARIABLE_PATTERN
} from './html-render-page'

export {
  FILL_IN_PAGE,
  MAX_FIT_HEIGHT,
  MEASURE_CONTENT_HEIGHT,
  RENDER_FAILED_IN_PAGE,
  VARIABLE_PATTERN
} from './html-render-page'

export const RENDER_URL = 'https://microlink.io/render.html'

export const MAX_REQUEST_URL_LENGTH = 8000

export const TOO_LARGE_CODE = HTML_TOO_LARGE_CODE
export const RENDER_FAILED_CODE = HTML_RENDER_FAILED_CODE

export const FORMATS = ['png', 'jpeg']

export const SCALES = [1, 2]

export const SIZE_LIMITS = { min: 100, max: 2000 }

export const DEFAULT_OPTIONS = {
  width: 1200,
  height: 630,
  scale: 2,
  format: 'png',
  fullPage: false
}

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

export const findVariables = html => [
  ...new Set(Array.from(html.matchAll(VARIABLE_PATTERN), match => match[1]))
]

export const activeValues = (html, values = {}) =>
  Object.fromEntries(
    findVariables(html)
      .filter(name => Object.hasOwn(values, name))
      .map(name => [name, String(values[name])])
  )

const escapeHtml = value =>
  value.replace(/[&<>"']/g, char => `&#${char.charCodeAt(0)};`)

export const fillVariables = (html, values = {}) => {
  const valueOf = name =>
    Object.hasOwn(values, name) ? String(values[name]) : null
  const fill = (text, encode) =>
    text.replace(VARIABLE_PATTERN, (placeholder, name) => {
      const value = valueOf(name)
      return value === null ? placeholder : encode(value)
    })
  const asIs = value => value
  return html.replace(
    FILL_PATTERN,
    (match, comment, rawTextTag, rawTextName, rawText) => {
      if (comment !== undefined) return fill(comment, asIs)
      if (rawTextTag !== undefined) {
        return fill(rawTextTag, escapeHtml) + fill(rawText, asIs)
      }
      return fill(match, escapeHtml)
    }
  )
}

export const compressPayload = (html, values) =>
  compressHtml(JSON.stringify([html, values]))

export const renderTarget = (payload, values = {}, { fullPage } = {}) => {
  const search = new URLSearchParams(values)
  if (fullPage) search.set(FIT_PARAM, '1')
  search.set(PAYLOAD_PARAM, payload)
  return `${RENDER_URL}?${search}`
}

export const toQuery = options => {
  const { width, height, scale, format, fullPage } = toRenderOptions(options)
  return {
    meta: false,
    adblock: false,
    viewport: { width, height, deviceScaleFactor: scale },
    screenshot: fullPage ? { type: format, element: 'html' } : { type: format }
  }
}

export const buildRender = async (html, options, values = {}) => {
  const active = activeValues(html, values)
  const { fullPage } = toRenderOptions(options)
  const payload = await compressPayload(html, active)
  const target = renderTarget(payload, active, { fullPage })
  const query = toQuery(options)
  const url = microlink.apiUrl(target, { ...query, embed: 'screenshot.url' })
  return { target, query, url }
}

const failure = (code, message) =>
  Object.assign(new Error(message), { code, description: message })

export const tooLargeError = () =>
  failure(
    TOO_LARGE_CODE,
    'This HTML is too large to send in one request. Move big inline images or fonts to URLs and try again.'
  )

const renderFailed = () =>
  failure(RENDER_FAILED_CODE, 'The HTML could not be rendered.')

export const exceedsUrlLimit = url => url.length > MAX_REQUEST_URL_LENGTH

const downloadImage = async (url, signal) => {
  const response = await fetch(url, { signal })
  if (!response.ok) throw renderFailed()
  return URL.createObjectURL(await response.blob())
}

export const renderHtml = async (html, options, values, { signal } = {}) => {
  const { target, query, url } = await buildRender(html, options, values)
  signal?.throwIfAborted()
  if (exceedsUrlLimit(url)) throw tooLargeError()
  const { data } = await microlink.request(target, query)
  const screenshot = data?.screenshot
  if (!screenshot?.url) throw renderFailed()
  return {
    src: await downloadImage(screenshot.url, signal),
    format: query.screenshot.type,
    width: screenshot.width,
    height: screenshot.height
  }
}

export const imageFilename = format =>
  `html-to-image.${format === 'jpeg' ? 'jpg' : format}`
