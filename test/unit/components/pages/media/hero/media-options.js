import { describe, expect, test } from 'vitest'

import {
  DEFAULT_VALUES,
  isDefaultValues,
  mediaParams,
  mediaPrompt,
  mediaQuery,
  selectedKinds
} from '../../../../../../src/components/pages/media/hero/media-options'
import {
  SAVED_RESULTS,
  mediaSnippets,
  savedResultFor
} from '../../../../../../src/components/pages/media/hero/use-fetch-media'

const URL = 'https://example.com/a?b=1'
const ENCODED = `url=${encodeURIComponent(URL)}`

describe('mediaQuery', () => {
  test('defaults to video and audio with metadata', () => {
    expect(mediaQuery(URL, DEFAULT_VALUES)).toBe(`${ENCODED}&video&audio`)
    expect(mediaQuery(URL)).toBe(mediaQuery(URL, DEFAULT_VALUES))
  })

  test('video off asks only for audio', () => {
    expect(mediaQuery(URL, { ...DEFAULT_VALUES, video: false })).toBe(
      `${ENCODED}&audio`
    )
  })

  test('audio off asks only for video', () => {
    expect(mediaQuery(URL, { ...DEFAULT_VALUES, audio: false })).toBe(
      `${ENCODED}&video`
    )
  })

  test('metadata off sends meta=false', () => {
    expect(mediaQuery(URL, { ...DEFAULT_VALUES, meta: false })).toBe(
      `${ENCODED}&video&audio&meta=false`
    )
  })

  test('with every kind off only the url is left', () => {
    expect(
      mediaQuery(URL, { ...DEFAULT_VALUES, video: false, audio: false })
    ).toBe(ENCODED)
  })
})

describe('mediaParams', () => {
  test('feeds the snippets the same options as the request', () => {
    expect(mediaParams()).toEqual({ video: true, audio: true })
    expect(
      mediaParams({ ...DEFAULT_VALUES, audio: false, meta: false })
    ).toEqual({ video: true, meta: false })
  })

  test('the snippets carry the toggled params', () => {
    const snippets = mediaSnippets(URL, { ...DEFAULT_VALUES, meta: false })
    expect(snippets.cURL).toContain('video=true')
    expect(snippets.cURL).toContain('audio=true')
    expect(snippets.cURL).toContain('meta=false')
    expect(mediaSnippets(URL, DEFAULT_VALUES).cURL).not.toContain('meta')
  })
})

describe('mediaSnippets', () => {
  const javascript = values =>
    mediaSnippets(URL, { ...DEFAULT_VALUES, ...values }).JavaScript

  test.each([{}, { audio: false }, { video: false }])(
    'keep the metadata the request reads with %o',
    values => {
      expect(javascript(values)).toContain('microlink.metadata(')
      expect(javascript(values)).not.toContain('meta: false')
    }
  )

  test('ask for both files in one call without metadata', () => {
    const code = javascript({ meta: false })
    expect(code).toContain('microlink.metadata(')
    for (const flag of ['meta: false', 'video: true', 'audio: true']) {
      expect(code).toContain(flag)
    }
  })

  test.each([
    ['video', { audio: false }],
    ['audio', { video: false }]
  ])('use the %s method for that file alone', (method, values) => {
    expect(javascript({ ...values, meta: false })).toContain(
      `microlink.${method}(`
    )
  })
})

describe('selectedKinds', () => {
  test('lists the media kinds that are on', () => {
    expect(selectedKinds(DEFAULT_VALUES)).toEqual(['video', 'audio'])
    expect(selectedKinds({ ...DEFAULT_VALUES, video: false })).toEqual([
      'audio'
    ])
    expect(
      selectedKinds({ ...DEFAULT_VALUES, video: false, audio: false })
    ).toEqual([])
  })
})

describe('mediaPrompt', () => {
  test('names the kinds the agent should extract', () => {
    expect(mediaPrompt(URL)).toContain(
      `extract the video and audio from ${URL}`
    )
    expect(mediaPrompt(URL, { ...DEFAULT_VALUES, video: false })).toContain(
      `extract the audio from ${URL}`
    )
    expect(
      mediaPrompt(URL, { ...DEFAULT_VALUES, video: false, audio: false })
    ).toContain(`extract the media from ${URL}`)
  })
})

describe('savedResultFor', () => {
  const [video, audio] = SAVED_RESULTS

  test('bundles a video and an audio example', () => {
    expect(video.video.url).toMatch(/^https:\/\//)
    expect(audio.audio.url).toMatch(/^https:\/\//)
  })

  test('serves a saved example only for the default options', () => {
    expect(savedResultFor(video.url, DEFAULT_VALUES)).toBe(video)
    expect(savedResultFor(audio.url, DEFAULT_VALUES)).toBe(audio)
    expect(
      savedResultFor(audio.url, { ...DEFAULT_VALUES, meta: false })
    ).toBeUndefined()
    expect(isDefaultValues({ ...DEFAULT_VALUES, video: false })).toBe(false)
  })

  test('fetches live for other urls and when the response is wanted', () => {
    expect(savedResultFor(URL, DEFAULT_VALUES)).toBeUndefined()
    expect(
      savedResultFor(video.url, DEFAULT_VALUES, { needsResponseDetails: true })
    ).toBeUndefined()
  })
})
