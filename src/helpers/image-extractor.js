import { isQuotaRefusal, normalizeApiError } from './api-error'
import { hostnameOf } from './extract-domain'
import { FREE_PLAN_CONCURRENT_REQUESTS } from './free-tier'
import microlink from './microlink'
import { ACCOUNT_ERROR_CODE } from './session-request'
import { uniqueNames } from './unique-names'

export const IMAGES_QUERY = {
  data: {
    images: { selectorAll: 'img', attr: ['data-src', 'src'], type: 'image' }
  },
  meta: false
}

export const DIRECT_CONCURRENCY = 8
export const API_CONCURRENCY = FREE_PLAN_CONCURRENT_REQUESTS
const DIRECT_TIMEOUT_MS = 30 * 1000
const MAX_NAME_LENGTH = 80
const TRACKING_PIXEL_SIDE = 1
const DEFAULT_NAME = 'image'
const INLINE_PROTOCOL = 'data:'
const LISTED_PROTOCOLS = ['http:', 'https:', INLINE_PROTOCOL]
const UNKNOWN_BINARY = /^(application|binary)\/octet-stream/
const NOT_NAME_SAFE = /[^\p{L}\p{M}\p{N}_-]+/gu
const EDGE_DASHES = /^-+|-+$/g
const FILE_EXTENSION = /\.([a-z0-9]{2,5})$/i
const EXTENSIONS = { jpeg: 'jpg', 'svg+xml': 'svg' }
const IMAGE_EXTENSIONS = new Set([
  'apng',
  'avif',
  'bmp',
  'gif',
  'heic',
  'heif',
  'ico',
  'jfif',
  'jpeg',
  'jpg',
  'jxl',
  'png',
  'svg',
  'tif',
  'tiff',
  'webp'
])

export const isInline = url => url.startsWith(INLINE_PROTOCOL)

const isTrackingPixel = ({ width, height }) =>
  width <= TRACKING_PIXEL_SIDE && height <= TRACKING_PIXEL_SIDE

const absoluteUrl = (url, pageUrl) => {
  try {
    const { protocol, href } = new URL(url, pageUrl)
    return LISTED_PROTOCOLS.includes(protocol) ? href : null
  } catch {
    return null
  }
}

const withAbsoluteUrl = (image, pageUrl) => ({
  ...image,
  url: image?.url ? absoluteUrl(image.url, pageUrl) : null
})

const isListed = image =>
  Boolean(image.url) && !(image.width && image.height && isTrackingPixel(image))

const decode = value => {
  try {
    return decodeURIComponent(value)
  } catch {
    return value
  }
}

const lastSegment = url =>
  isInline(url) ? '' : decode(new URL(url).pathname.split('/').pop())

const toName = segment =>
  Array.from(segment.replace(FILE_EXTENSION, '').replace(NOT_NAME_SAFE, '-'))
    .slice(0, MAX_NAME_LENGTH)
    .join('')
    .replace(EDGE_DASHES, '') || DEFAULT_NAME

const imageExtensionOf = segment => {
  const extension = segment.match(FILE_EXTENSION)?.[1].toLowerCase()
  return IMAGE_EXTENSIONS.has(extension) ? extension : ''
}

const toFormat = ({ type }, segment) => {
  const format = type || imageExtensionOf(segment)
  return EXTENSIONS[format] ?? format
}

export const uniqueByUrl = images => [
  ...new Map(images.map(image => [image.url, image])).values()
]

export const toImages = (data, pageUrl) => {
  const listed = uniqueByUrl(
    (data?.images ?? [])
      .map(image => withAbsoluteUrl(image, pageUrl))
      .filter(isListed)
  )
  const segments = listed.map(({ url }) => lastSegment(url))
  const names = uniqueNames(segments.map(toName))

  return listed.map((image, index) => {
    const format = toFormat(image, segments[index])
    return {
      url: image.url,
      inline: isInline(image.url),
      filename: format ? `${names[index]}.${format}` : names[index],
      format,
      width: image.width,
      height: image.height,
      size: image.size_pretty
    }
  })
}

export const fetchImages = async url => {
  const { data } = await microlink.request(url, IMAGES_QUERY)
  return toImages(data, url)
}

export const archiveName = pageUrl => `${hostnameOf(pageUrl)}-images.zip`

const unavailable = message =>
  Object.assign(new Error(message), { isUnavailable: true })

const REFUSED_STATUSES = [401, 403, 429]

const TEMPORARY_CODES = [
  'ECONCURRENCY',
  'ETIMEOUT',
  'EBRWSRTIMEOUT',
  'EFATAL',
  'EFATALCLIENT',
  ACCOUNT_ERROR_CODE
]

const isRefusedForGood = ({ code, statusCode }) =>
  code === 'EFATALCLIENT' &&
  statusCode >= 400 &&
  statusCode < 500 &&
  statusCode !== 408

const isTemporary = error =>
  TEMPORARY_CODES.includes(error?.code) && !isRefusedForGood(error)

const isImageType = type =>
  type.startsWith('image/') || UNKNOWN_BINARY.test(type)

const abortedByAny = signals => {
  const controller = new AbortController()
  for (const signal of signals) {
    if (signal.aborted) controller.abort(signal.reason)
    signal.addEventListener('abort', () => controller.abort(signal.reason), {
      once: true
    })
  }
  return controller.signal
}

export const readDirect = async (
  { url },
  { fetcher = globalThis.fetch, signal } = {}
) => {
  const timeout = AbortSignal.timeout(DIRECT_TIMEOUT_MS)
  const options = {
    referrerPolicy: 'no-referrer',
    signal: signal ? abortedByAny([signal, timeout]) : timeout
  }
  const response = await fetcher(url, options).catch(() =>
    fetcher(url, { ...options, cache: 'reload' })
  )
  if (REFUSED_STATUSES.includes(response.status)) {
    throw new Error(`The site answered ${response.status}.`)
  }
  if (!response.ok) throw unavailable(`The site answered ${response.status}.`)
  const blob = await response.blob()
  if (blob.type && !isImageType(blob.type)) {
    throw unavailable('The link is not an image.')
  }
  return blob
}

const contentTypeOf = headers =>
  (typeof headers?.get === 'function'
    ? headers.get('content-type')
    : headers?.['content-type']) || ''

export const readThroughApi = async ({ url }) => {
  const { body, headers } = await microlink.request(url, {
    embed: 'url',
    meta: false
  })
  const blob = new Blob([body], { type: contentTypeOf(headers) })
  if (!isImageType(blob.type)) throw new Error('The API found no image.')
  return blob
}

export const readImages = async (images, read, { concurrency, signal }) => {
  const blobs = new Map()
  const unavailable = new Set()
  const failed = new Set()
  const pending = [...images]
  let quotaError = null
  let temporaryError = null

  const work = async () => {
    while (pending.length > 0 && !quotaError && !signal?.aborted) {
      const image = pending.shift()
      try {
        blobs.set(image, await read(image, { signal }))
      } catch (error) {
        if (signal?.aborted) return
        if (isQuotaRefusal(error)) {
          quotaError = normalizeApiError.fromMql(error)
        } else if (isTemporary(error)) {
          temporaryError = normalizeApiError.fromMql(error)
        } else if (error?.isUnavailable || image.inline) {
          unavailable.add(image)
        } else {
          failed.add(image)
        }
      }
    }
  }

  await Promise.all(Array.from({ length: concurrency }, work))

  return {
    files: images
      .filter(image => blobs.has(image))
      .map(image => ({ filename: image.filename, blob: blobs.get(image) })),
    blocked: images.filter(image => failed.has(image)),
    unavailable: images.filter(image => unavailable.has(image)),
    unread: images.filter(
      image =>
        !blobs.has(image) && !failed.has(image) && !unavailable.has(image)
    ),
    error: quotaError ?? temporaryError
  }
}
