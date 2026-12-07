import prependHttp from 'prepend-http'
import microlink from './microlink'
import { saveBlob } from './video-downloader'

export const THEMES = ['light', 'dark']
export const DEFAULT_THEME = 'light'

export const EMBED_ORIGIN = 'https://platform.twitter.com/embed/Tweet.html'

export const VIEWPORT = { width: 550, height: 800, deviceScaleFactor: 2 }

export const CARD_WAIT_MS = 4000

export const CARD_TEXT = `new Promise(resolve => {
  const started = Date.now()
  const read = () => {
    const card = document.querySelector('article')
    if (card) return resolve(card.innerText)
    if (Date.now() - started > ${CARD_WAIT_MS}) return resolve(null)
    setTimeout(read, 100)
  }
  read()
})`

const UNCROPPED = {
  width: VIEWPORT.width * VIEWPORT.deviceScaleFactor,
  height: VIEWPORT.height * VIEWPORT.deviceScaleFactor
}

const PNG_TYPE = 'image/png'

const UNCACHED = { cache: 'no-store' }

export const REQUEST_OPTIONS = {
  screenshot: { element: 'article' },
  meta: false,
  viewport: VIEWPORT,
  data: { post: { evaluate: CARD_TEXT } }
}

const POST_HOSTS = ['x.com', 'twitter.com']
const WEB_PROTOCOLS = ['http:', 'https:']
const HOST_PREFIX = /^(?:www|mobile|m)\./
const STATUS_PATH = /^\/(?:\w{1,15}|i\/web|i)\/status(?:es)?\/(\d+)(?:\/|$)/
const HANDLE = /^@\w{1,15}$/

export const themeOf = value => (THEMES.includes(value) ? value : DEFAULT_THEME)

export const postIdOf = input => {
  const trimmed = String(input ?? '').trim()
  if (!trimmed) return null
  try {
    const { protocol, hostname, pathname } = new URL(prependHttp(trimmed))
    if (!WEB_PROTOCOLS.includes(protocol)) return null
    const host = hostname.toLowerCase().replace(HOST_PREFIX, '')
    if (!POST_HOSTS.includes(host)) return null
    return pathname.match(STATUS_PATH)?.[1] ?? null
  } catch {
    return null
  }
}

export const embedUrlOf = (id, theme = DEFAULT_THEME) =>
  `${EMBED_ORIGIN}?id=${id}&theme=${themeOf(theme)}`

const authorOf = text => {
  const [name = '', handle = ''] = text.split('\n').map(line => line.trim())
  return HANDLE.test(handle) ? { name, handle } : { name: null, handle: null }
}

const isCropped = ({ width, height } = {}) =>
  width > 0 &&
  height > 0 &&
  !(width === UNCROPPED.width && height === UNCROPPED.height)

export const IMAGE_NOT_LOADED = 'The screenshot did not load. Try again.'

const isMeasured = ({ width, height } = {}) => width > 0 && height > 0

export const toScreenshotResult = (data = {}, { id, theme }, size = {}) => {
  const text = typeof data.post === 'string' ? data.post.trim() : ''
  const image = data.screenshot?.url
  if (image && !text && !isMeasured(size)) throw new Error(IMAGE_NOT_LOADED)
  if (!image || !(text || isCropped(size))) return { id, theme, found: false }
  return { id, theme, found: true, image, ...authorOf(text), ...size }
}

const measure = url =>
  new Promise(resolve => {
    const image = new globalThis.Image()
    image.onload = () =>
      resolve({ width: image.naturalWidth, height: image.naturalHeight })
    image.onerror = () => resolve({})
    image.src = url
  })

export const fetchTweetScreenshot = async (
  { id, theme },
  { request = microlink.request, sizeOf = measure } = {}
) => {
  const { data = {} } = await request(embedUrlOf(id, theme), REQUEST_OPTIONS)
  const image = data.screenshot?.url
  const size = image ? await sizeOf(image) : {}
  return toScreenshotResult(data, { id, theme }, size)
}

export const screenshotFilename = ({ handle, id, theme }) =>
  `${handle ? handle.slice(1).toLowerCase() : 'post'}-${id}-${theme}.png`

export const screenshotAlt = ({ name, handle }) =>
  name
    ? `Screenshot of a post by ${name} (${handle}) on X`
    : 'Screenshot of a post on X'

const redrawAsPng = async blob => {
  const bitmap = await globalThis.createImageBitmap(blob)
  const canvas = document.createElement('canvas')
  canvas.width = bitmap.width
  canvas.height = bitmap.height
  canvas.getContext('2d').drawImage(bitmap, 0, 0)
  return new Promise((resolve, reject) =>
    canvas.toBlob(
      png => (png ? resolve(png) : reject(new Error('PNG encoding failed'))),
      PNG_TYPE
    )
  )
}

export const toPng = async (blob, { redraw = redrawAsPng } = {}) =>
  blob.type === PNG_TYPE ? blob : redraw(blob)

export const downloadScreenshot = async (
  url,
  filename,
  { fetcher = globalThis.fetch, save = saveBlob, convert = toPng } = {}
) => {
  const response = await fetcher(url, UNCACHED)
  if (!response.ok) throw new Error(`The image responded ${response.status}`)
  save(await convert(await response.blob()), filename)
}
