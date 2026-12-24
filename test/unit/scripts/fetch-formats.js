import { createRequire } from 'node:module'
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest'

import { getFileType } from '../../../scripts/fetch-data/providers/fetch-formats'

const require = createRequire(import.meta.url)
const PROVIDER = require.resolve(
  '../../../scripts/fetch-data/providers/fetch-formats'
)
const CDN = 'https://cdn.microlink.io/file-examples'

const API_FILES = {
  'sample.aac': { type: 'aac', size: 1000, duration: 5 },
  'sample.mp4': {
    type: 'mp4',
    size: 2000,
    width: 640,
    height: 360,
    duration: 10
  },
  'sample.png': {
    type: 'png',
    size: 300,
    width: 100,
    height: null,
    palette: ['#fff']
  },
  'sample.pdf': { type: 'pdf' },
  'sample.webm': { type: 'webm', size: 500, duration: 4 },
  'sample.mkv': null,
  'sample.ogv': 'ERATE',
  'sample.avi': 'EUNAVAILABLE',
  'sample.flv': 'ECONNRESET',
  'sample.mov': { poster: { size: 10, width: 640, height: 360 } },
  'sample.heic': { unread: 'image' },
  'sample.spx': { filedAs: 'video', size: 70, duration: 2 },
  'sample.mpg': {
    type: 'mpg',
    size: 900,
    width: 320,
    height: 240,
    duration: 1,
    alsoAudio: { size: 900, duration: 1 }
  },
  'sample.3gp': 'EUNREACHABLE',
  'sample.mpeg': 'ETTL',
  'sample.m4v': 'EAUTH',
  'sample.wmv': 'EPRO'
}

const API_ERRORS = {
  null: { code: 'EINVALURL', statusCode: 400 },
  ERATE: { code: 'ERATE', statusCode: 429 },
  EUNAVAILABLE: { code: 'EUNAVAILABLE', statusCode: 503 },
  ECONNRESET: { code: 'ECONNRESET' },
  EUNREACHABLE: { code: 'EUNREACHABLE', statusCode: 424 },
  ETTL: { code: 'ETTL', statusCode: 400 },
  EAUTH: { code: 'EAUTH', statusCode: 403 },
  EPRO: { code: 'EPRO', statusCode: 403 }
}

const MEDIA_KEYS = { aac: 'audio', mp4: 'video', png: 'image', webm: 'audio' }

const fileNameOf = fileUrl => fileUrl.replace(`${CDN}/`, '')

const OPT_IN_KEYS = ['video', 'audio']

const answerOnlyWhatWasAsked = (options, data) =>
  Object.fromEntries(
    Object.entries(data).filter(
      ([key]) => !OPT_IN_KEYS.includes(key) || options[key]
    )
  )

const answer = fileUrl => {
  const name = fileNameOf(fileUrl)
  const file = API_FILES[name]
  if (file === null || typeof file === 'string') {
    throw Object.assign(new Error('failed'), API_ERRORS[file])
  }
  if (file.poster) return { video: null, image: file.poster }
  if (file.unread) return { [file.unread]: null }
  if (file.filedAs) return { [file.filedAs]: file }
  if (file.alsoAudio) return { audio: file.alsoAudio, video: file }
  const key = MEDIA_KEYS[name.split('.').pop()]
  return key ? { [key]: file } : { url: fileUrl }
}

const createFakeClient = requests => ({
  request: async (fileUrl, options) => {
    requests.push({ fileUrl, options })
    const data = answerOnlyWhatWasAsked(options, answer(fileUrl))
    return { data, response: { url: fileUrl } }
  }
})

it('resolves the media type from the file extension', () => {
  expect(getFileType(`${CDN}/sample.png`)).toBe('image')
  expect(getFileType(`${CDN}/sample.webp`)).toBe('image')
  expect(getFileType(`${CDN}/sample.mp4`)).toBe('video')
  expect(getFileType(`${CDN}/sample.mp3`)).toBe('audio')
  expect(getFileType(`${CDN}/sample.pdf`)).toBe('application')
})

it('falls back to application for unknown extensions', () => {
  expect(getFileType('https://example.com/file.unknownext')).toBe('application')
})

describe('collectFormats', () => {
  let provider
  const requests = []
  let score
  let formats

  beforeAll(async () => {
    const client = createFakeClient(requests)
    require.cache[require.resolve('microlink.io')] = { exports: () => client }
    delete require.cache[PROVIDER]
    provider = require(PROVIDER)
    vi.spyOn(globalThis, 'fetch').mockImplementation(async url => {
      if (String(url) !== `${CDN}/index.json`) {
        throw new Error(`unexpected ${url}`)
      }
      return { json: async () => Object.keys(API_FILES) }
    })
    ;[{ score }, formats] = await provider.collectFormats()
  })

  afterAll(() => {
    vi.restoreAllMocks()
    delete require.cache[require.resolve('microlink.io')]
    delete require.cache[PROVIDER]
  })

  const formatOf = extension =>
    formats.find(format => format.extension === extension)

  it('asks the mocked client once per CDN file', () => {
    expect(requests).toHaveLength(Object.keys(API_FILES).length)
  })

  it('requests each file directly, asking for its media details', () => {
    expect(requests.map(({ fileUrl }) => fileUrl).sort()).toEqual(
      Object.keys(API_FILES)
        .map(name => `${CDN}/${name}`)
        .sort()
    )
  })

  it('asks only for the details its file type can have', () => {
    const optionsOf = name =>
      requests.find(({ fileUrl }) => fileUrl === `${CDN}/${name}`).options
    expect(optionsOf('sample.png')).toEqual({ palette: true, ttl: 'max' })
    expect(optionsOf('sample.mp4')).toEqual({
      video: true,
      audio: true,
      ttl: 'max'
    })
    expect(optionsOf('sample.aac')).toEqual({
      video: true,
      audio: true,
      ttl: 'max'
    })
    expect(optionsOf('sample.pdf')).toEqual({ ttl: 'max' })
  })

  it('keeps a media file the API could not read, as not detected', () => {
    expect(provider.toFormat(`${CDN}/sample.mp4`)).toMatchObject({
      size: false,
      width: false,
      height: false,
      duration: false
    })
  })

  it('links each format to the CDN file it tested', () => {
    expect(formats.map(({ url }) => url)).toEqual([
      `${CDN}/sample.aac`,
      `${CDN}/sample.heic`,
      `${CDN}/sample.mkv`,
      `${CDN}/sample.mov`,
      `${CDN}/sample.mp4`,
      `${CDN}/sample.mpg`,
      `${CDN}/sample.pdf`,
      `${CDN}/sample.png`,
      `${CDN}/sample.spx`,
      `${CDN}/sample.webm`
    ])
  })

  it('does not count an absent or null field as detected', () => {
    expect(formatOf('png').height).toBe(false)
    expect(
      provider.toFormat(`${CDN}/sample.mp3`, { duration: 3 })
    ).toMatchObject({ size: false, duration: true })
  })

  it('marks size as not applicable for files it cannot measure', () => {
    expect(formatOf('pdf')).not.toHaveProperty('size')
  })

  it('keeps a file whose request failed, as not detected', () => {
    expect(formatOf('mkv')).toEqual({
      url: `${CDN}/sample.mkv`,
      extension: 'mkv',
      type: 'video',
      size: false,
      height: false,
      width: false,
      duration: false
    })
  })

  it('leaves out a file whose request failed for a passing reason', () => {
    expect(formatOf('ogv')).toBeUndefined()
    expect(formatOf('avi')).toBeUndefined()
    expect(formatOf('flv')).toBeUndefined()
    expect(formatOf('3gp')).toBeUndefined()
  })

  it('leaves out a file whose request failed for an account reason', () => {
    expect(formatOf('mpeg')).toBeUndefined()
    expect(formatOf('m4v')).toBeUndefined()
    expect(formatOf('wmv')).toBeUndefined()
  })

  it('reads a video answered under both media keys from its own key', () => {
    expect(formatOf('mpg')).toMatchObject({
      size: true,
      height: true,
      width: true,
      duration: true
    })
  })

  it('never credits a video with the measures of its poster image', () => {
    expect(formatOf('mov')).toMatchObject({
      size: false,
      height: false,
      width: false
    })
  })

  it('keeps an image the API answered with no image data, as not detected', () => {
    expect(formatOf('heic')).toMatchObject({
      size: false,
      height: false,
      width: false,
      palette: false
    })
  })

  it('reads an audio file the API filed as a video', () => {
    expect(formatOf('spx')).toMatchObject({ size: true, duration: true })
  })

  it('reads a media file the API filed under another media key', () => {
    expect(formatOf('webm')).toMatchObject({ size: true, duration: true })
  })

  it('marks duration as not detected for a video that reports none', () => {
    expect(provider.toFormat(`${CDN}/sample.webm`, { size: 1 })).toMatchObject({
      duration: false
    })
  })

  it('marks height and width as not applicable for audio and documents', () => {
    expect(formatOf('aac')).not.toHaveProperty('height')
    expect(formatOf('aac')).not.toHaveProperty('width')
    expect(formatOf('pdf')).not.toHaveProperty('height')
    expect(formatOf('pdf')).not.toHaveProperty('width')
  })

  it('records every field of a fully detected video', () => {
    expect(formatOf('mp4')).toEqual({
      url: `${CDN}/sample.mp4`,
      extension: 'mp4',
      type: 'video',
      size: true,
      height: true,
      width: true,
      duration: true
    })
  })

  it('scores the collected formats over applicable fields only', () => {
    expect(score).toBe('53.13%')
  })

  it('scores 0% when no format has an applicable field', () => {
    expect(provider.getConfidence([{}, {}])).toEqual({ score: '0%' })
  })

  it('ignores not applicable fields in the confidence score', () => {
    expect(
      provider.getConfidence([
        { size: true, duration: true },
        { size: false },
        { size: true, height: false, width: true }
      ])
    ).toEqual({ score: '66.67%' })
  })
})

describe('collectFormats against a rate limit', () => {
  afterAll(() => {
    vi.restoreAllMocks()
    delete require.cache[require.resolve('microlink.io')]
    delete require.cache[PROVIDER]
  })

  it('retries a 429 with Retry-After and keeps the file', async () => {
    let calls = 0
    const client = {
      request: async () => {
        if (calls++ === 0) {
          throw Object.assign(new Error('refused'), {
            code: 'ECONCURRENCY',
            statusCode: 429,
            headers: { 'retry-after': '0' }
          })
        }
        return { data: {} }
      }
    }
    require.cache[require.resolve('microlink.io')] = { exports: () => client }
    delete require.cache[PROVIDER]
    vi.spyOn(globalThis, 'fetch').mockResolvedValue({
      json: async () => ['sample.pdf']
    })

    const [, formats] = await require(PROVIDER).collectFormats()

    expect(calls).toBe(2)
    expect(formats.map(({ extension }) => extension)).toEqual(['pdf'])
  })
})

describe('collectFormats requests in flight', () => {
  const apiKey = process.env.MICROLINK_API_KEY

  afterAll(() => {
    if (apiKey === undefined) delete process.env.MICROLINK_API_KEY
    else process.env.MICROLINK_API_KEY = apiKey
    vi.restoreAllMocks()
    delete require.cache[require.resolve('microlink.io')]
    delete require.cache[PROVIDER]
  })

  it.each([
    ['with an API key', 'secret', 5],
    ['without an API key', '', 2]
  ])('%s', async (_, key, limit) => {
    let inFlight = 0
    let max = 0
    const client = {
      request: async () => {
        max = Math.max(max, ++inFlight)
        await new Promise(resolve => setTimeout(resolve, 5))
        inFlight--
        return { data: {} }
      }
    }
    process.env.MICROLINK_API_KEY = key
    require.cache[require.resolve('microlink.io')] = { exports: () => client }
    delete require.cache[PROVIDER]
    vi.spyOn(globalThis, 'fetch').mockResolvedValue({
      json: async () => Array.from({ length: 12 }, (_, i) => `${i}.pdf`)
    })

    await require(PROVIDER).collectFormats()

    expect(max).toBe(limit)
  })
})
