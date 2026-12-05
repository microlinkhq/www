import microlink from './microlink'
import { HTML_RENDER_FAILED_CODE, HTML_TOO_LARGE_CODE } from './api-error'

export const RENDER_URL = 'https://example.com/'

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

export const MAX_FIT_HEIGHT = 20000

export const MEASURE_CONTENT_HEIGHT = `() => {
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
    .filter(node => node.tagName !== 'SCRIPT' && node.tagName !== 'STYLE')
  const bottom = nodes.reduce((tallest, node) => {
    const rect = node.getBoundingClientRect()
    const margin = parseFloat(getComputedStyle(node).marginBottom) || 0
    const edge = rect.bottom + window.scrollY + margin
    return Math.max(tallest, Math.min(edge, clipBottom(node)))
  }, 0)
  return Math.min(${MAX_FIT_HEIGHT}, Math.max(1, Math.ceil(bottom) || 1))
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

export const VARIABLE_PATTERN = /{{\s*([A-Za-z_][\w-]*)\s*}}/g

export const findVariables = html => [
  ...new Set(Array.from(html.matchAll(VARIABLE_PATTERN), match => match[1]))
]

export const activeValues = (html, values = {}) =>
  Object.fromEntries(
    findVariables(html)
      .filter(name => Object.hasOwn(values, name))
      .map(name => [name, String(values[name])])
  )

const RAW_TEXT_ELEMENTS = [
  'script',
  'style',
  'xmp',
  'iframe',
  'noembed',
  'noframes',
  'noscript',
  'plaintext'
]

const RAW_TEXT_NAMES = RAW_TEXT_ELEMENTS.join('|')

const ESCAPABLE_RAW_TEXT_NAMES = 'textarea|title'

const TAG_BODY = '(?:"[^"]*"|\'[^\']*\'|[^\'">])*>?'

const COMMENT_SOURCE = '(<!--[\\s\\S]*?(?:-->|$))'

const RAW_TEXT_SOURCE = `(<(${RAW_TEXT_NAMES})(?=[\\s/>])${TAG_BODY})([\\s\\S]*?)(?=<\\/\\3\\s*>|$)`

const ESCAPABLE_RAW_TEXT_SOURCE = `<(${ESCAPABLE_RAW_TEXT_NAMES})(?=[\\s/>])${TAG_BODY}[\\s\\S]*?(?=<\\/\\5\\s*>|$)`

const TAG_SOURCE = `<\\/?[A-Za-z]${TAG_BODY}`

const FILL_PATTERN = new RegExp(
  [
    COMMENT_SOURCE,
    RAW_TEXT_SOURCE,
    ESCAPABLE_RAW_TEXT_SOURCE,
    TAG_SOURCE,
    VARIABLE_PATTERN.source
  ].join('|'),
  'gi'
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

export const FILL_IN_PAGE = `([html, defaults]) => {
  const query = new URLSearchParams(location.search)
  const valueOf = name => query.has(name) ? query.get(name) : Object.hasOwn(defaults, name) ? defaults[name] : null
  const escapeHtml = value => value.replace(/[&<>"']/g, char => '&#' + char.charCodeAt(0) + ';')
  const asIs = value => value
  const fill = (text, encode) => text.replace(/${VARIABLE_PATTERN.source}/g, (placeholder, name) => {
    const value = valueOf(name)
    return value === null ? placeholder : encode(value)
  })
  return html.replace(/${FILL_PATTERN.source}/gi, (match, comment, rawTextTag, rawTextName, rawText) => {
    if (comment !== undefined) return fill(comment, asIs)
    if (rawTextTag !== undefined) return fill(rawTextTag, escapeHtml) + fill(rawText, asIs)
    return fill(match, escapeHtml)
  })
}`

const decompressInPage = payload =>
  `new Response(new Blob([Uint8Array.from(atob('${payload}'.replace(/-/g, '+').replace(/_/g, '/')), char => char.charCodeAt(0))]).stream().pipeThrough(new DecompressionStream('gzip'))).text()`

const WRITE_DOCUMENT = `html => {
  document.open()
  document.write(html)
  document.close()
}`

const LOAD_EAGERLY = `() => {
  for (const image of document.images) image.loading = 'eager'
}`

const PIN_TO_CONTENT = `() => {
  const pin = () => document.documentElement.style.setProperty('height', (${MEASURE_CONTENT_HEIGHT})() + 'px', 'important')
  pin()
  new ResizeObserver(pin).observe(document.body)
  document.addEventListener('load', pin, true)
  document.fonts.addEventListener('loadingdone', pin)
}`

export const RENDER_FAILED_IN_PAGE = 'The HTML could not be rendered: '

const SHOW_FAILURE = `error => {
  document.documentElement.textContent = '${RENDER_FAILED_IN_PAGE}' + error.message
}`

export const renderScript = (payload, { fullPage }) =>
  [
    decompressInPage(payload),
    `.then(text => (${FILL_IN_PAGE})(JSON.parse(text)))`,
    `.then(${WRITE_DOCUMENT})`,
    `.then(${LOAD_EAGERLY})`,
    ...(fullPage ? [`.then(${PIN_TO_CONTENT})`] : []),
    `.catch(${SHOW_FAILURE})`
  ].join('\n')

export const compressPayload = (html, values) =>
  compressHtml(JSON.stringify([html, values]))

export const renderTarget = values => {
  const search = new URLSearchParams(values).toString()
  return search ? `${RENDER_URL}?${search}` : RENDER_URL
}

export const toQuery = (payload, options) => {
  const { width, height, scale, format, fullPage } = toRenderOptions(options)
  return {
    meta: false,
    adblock: false,
    viewport: { width, height, deviceScaleFactor: scale },
    screenshot: fullPage ? { type: format, element: 'html' } : { type: format },
    scripts: renderScript(payload, { fullPage })
  }
}

export const buildRender = async (html, options, values = {}) => {
  const active = activeValues(html, values)
  const target = renderTarget(active)
  const query = toQuery(await compressPayload(html, active), options)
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
