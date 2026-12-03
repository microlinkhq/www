import microlink from './microlink'

export const MAX_BUFFERED_BYTES = 200 * 1024 * 1024
export const PROBE_TIMEOUT_MS = 8000
export const PERCENT = 100
export const MAX_FILENAME_LENGTH = 80
export const DEFAULT_FILENAME = 'video'
export const DEFAULT_EXTENSION = 'mp4'

export const VIDEO_REQUEST = { referrerPolicy: 'no-referrer' }

const NOT_FILENAME_SAFE = /[^\p{L}\p{M}\p{N}]+/gu
const EDGE_DASHES = /^-+|-+$/g
const EXTENSION = /^[a-z0-9]{2,5}$/

export const toVideoResult = (data = {}) => ({
  video: data.video?.url ? data.video : null,
  title: data.title || null,
  publisher: data.publisher || null,
  image: data.image?.url || null,
  url: data.url || null
})

export const fetchVideo = async url => {
  const { data } = await microlink.request(url, { video: true })
  return toVideoResult(data)
}

const SECONDS_PER_MINUTE = 60
const SECONDS_PER_HOUR = 3600

const pad = value => String(value).padStart(2, '0')

export const formatDuration = seconds => {
  if (!Number.isFinite(seconds) || seconds < 0) return null
  const total = Math.round(seconds)
  const hours = Math.floor(total / SECONDS_PER_HOUR)
  const minutes = Math.floor((total % SECONDS_PER_HOUR) / SECONDS_PER_MINUTE)
  const rest = total % SECONDS_PER_MINUTE
  return hours
    ? `${hours}:${pad(minutes)}:${pad(rest)}`
    : `${minutes}:${pad(rest)}`
}

export const qualityLabel = ({ width, height } = {}) =>
  width > 0 && height > 0 ? `${Math.min(width, height)}p` : null

export const videoFacts = (video = {}) =>
  [
    qualityLabel(video),
    formatDuration(video.duration),
    video.size_pretty,
    video.type?.toUpperCase()
  ].filter(Boolean)

const truncate = (value, length) => Array.from(value).slice(0, length).join('')

const slugify = value =>
  truncate(
    String(value ?? '')
      .normalize('NFKC')
      .toLowerCase()
      .replace(NOT_FILENAME_SAFE, '-'),
    MAX_FILENAME_LENGTH
  ).replace(EDGE_DASHES, '')

export const videoFilename = ({ title, type } = {}) => {
  const name = slugify(title) || DEFAULT_FILENAME
  const extension = EXTENSION.test(type ?? '') ? type : DEFAULT_EXTENSION
  return `${name}.${extension}`
}

const contentLength = response =>
  Number(response.headers.get('content-length')) || 0

const isTooBig = bytes => bytes > MAX_BUFFERED_BYTES

export const canBuffer = async (
  url,
  {
    size,
    signal,
    timeoutMs = PROBE_TIMEOUT_MS,
    fetcher = globalThis.fetch
  } = {}
) => {
  if (isTooBig(size)) return false
  const controller = new AbortController()
  const abort = () => controller.abort()
  const timer = setTimeout(abort, timeoutMs)
  signal?.addEventListener('abort', abort)
  try {
    const response = await fetcher(url, {
      ...VIDEO_REQUEST,
      signal: controller.signal
    })
    return response.ok && !isTooBig(contentLength(response))
  } catch {
    return false
  } finally {
    clearTimeout(timer)
    signal?.removeEventListener('abort', abort)
    controller.abort()
  }
}

export class VideoTooBigError extends Error {
  constructor () {
    super('The video is too big to download in the browser.')
    this.name = 'VideoTooBigError'
  }
}

const readBody = async (response, { total, onProgress }) => {
  const expected = contentLength(response) || total || 0
  const reader = response.body.getReader()
  const chunks = []
  let received = 0
  let reported = null
  while (true) {
    const { done, value } = await reader.read()
    if (done) break
    received += value.byteLength
    if (isTooBig(received)) {
      await reader.cancel()
      throw new VideoTooBigError()
    }
    chunks.push(value)
    const percent = expected
      ? Math.min(Math.floor((received / expected) * PERCENT), PERCENT)
      : null
    if (percent !== reported) onProgress(percent)
    reported = percent
  }
  return new Blob(chunks, {
    type: response.headers.get('content-type') || 'video/mp4'
  })
}

export const bufferVideo = async (
  url,
  { size, signal, onProgress = () => {}, fetcher = globalThis.fetch } = {}
) => {
  const response = await fetcher(url, { ...VIDEO_REQUEST, signal })
  if (!response.ok) {
    throw new Error(`The video host answered ${response.status}.`)
  }
  if (isTooBig(contentLength(response))) throw new VideoTooBigError()
  return readBody(response, { total: size, onProgress })
}

const REVOKE_DELAY_MS = 40 * 1000

export const saveBlob = (blob, filename) => {
  const href = URL.createObjectURL(blob)
  const anchor = document.createElement('a')
  anchor.href = href
  anchor.download = filename
  anchor.click()
  setTimeout(() => URL.revokeObjectURL(href), REVOKE_DELAY_MS)
}
