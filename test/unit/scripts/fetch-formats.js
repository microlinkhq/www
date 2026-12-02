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
  'sample.pdf': { type: 'pdf' }
}

const fileNameOf = composeUrl =>
  new URL(composeUrl).searchParams.get('body').replace(`${CDN}/`, '')

const createFakeClient = requests => ({
  request: async (composeUrl, options) => {
    requests.push({ composeUrl, type: options.data.file.type })
    return {
      data: { file: API_FILES[fileNameOf(composeUrl)] },
      response: { url: composeUrl }
    }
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

  it('asks for the media type that measures each file', () => {
    const typeOf = name =>
      requests.find(({ composeUrl }) => fileNameOf(composeUrl) === name).type
    expect(typeOf('sample.png')).toBe('image')
    expect(typeOf('sample.mp4')).toBe('video')
    expect(typeOf('sample.aac')).toBe('audio')
    expect(typeOf('sample.pdf')).toBe('url')
  })

  it('links each format to the CDN file it tested', () => {
    expect(formats.map(({ url }) => url)).toEqual([
      `${CDN}/sample.aac`,
      `${CDN}/sample.mp4`,
      `${CDN}/sample.pdf`,
      `${CDN}/sample.png`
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
    expect(provider.toFormat(`${CDN}/sample.pdf`, { size: 900 })).toMatchObject(
      { size: true }
    )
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
    expect(score).toBe('90%')
  })

  it('counts dimensions a non-visual file does report', () => {
    expect(
      provider.toFormat(`${CDN}/sample.pdf`, { width: 612, height: 792 })
    ).toMatchObject({ height: true, width: true })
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
