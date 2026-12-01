import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'

import {
  editHistoryEntry,
  getConversionRequest,
  getHistoryFilename,
  getHistoryOptions,
  prependHistoryEntry,
  removeHistoryEntry,
  stringifyTruncatedResponse,
  stripNoisyMeta
} from '../../../../../../src/components/pages/markdown/tool/conversion'

const NOW = 1800000000000
const OPTIONS = {
  url: 'example.com',
  customSelector: '',
  adblock: true,
  cache: true,
  meta: true,
  waitForLoad: false
}

describe('stripNoisyMeta', () => {
  test('drops image and logo details and keeps the rest', () => {
    const noise = [
      'image_url',
      'image_type',
      'image_size',
      'image_height',
      'image_width',
      'image_size_pretty',
      'logo_url',
      'logo_type',
      'logo_size',
      'logo_height',
      'logo_width',
      'logo_size_pretty'
    ]
    const frontmatter = ['title: Hi', ...noise.map(key => `${key}: x`)].join(
      '\n'
    )
    expect(stripNoisyMeta(`---\n${frontmatter}\n---\n# Hi`)).toBe(
      '---\ntitle: Hi\n---\n# Hi'
    )
  })

  test.each(['# No metadata', '', undefined, null])('keeps %j as is', value => {
    expect(stripNoisyMeta(value)).toBe(value)
  })

  test('keeps a list of matches as is', () => {
    const matches = ['one', 'two']
    expect(stripNoisyMeta(matches)).toBe(matches)
  })
})

describe('getConversionRequest', () => {
  test('converts the whole page by default', () => {
    expect(getConversionRequest(OPTIONS)).toEqual({
      meta: true,
      data: { markdown: { attr: 'markdown' } },
      adblock: true,
      force: false
    })
  })

  test('applies every setting', () => {
    expect(
      getConversionRequest({
        ...OPTIONS,
        customSelector: ' article ',
        adblock: false,
        cache: false,
        meta: false,
        waitForLoad: true
      })
    ).toEqual({
      meta: false,
      data: { markdown: { selectorAll: 'article', attr: 'markdown' } },
      adblock: false,
      force: true,
      prerender: true,
      waitUntil: 'load'
    })
  })
})

describe('stringifyTruncatedResponse', () => {
  const getMarkdown = markdown =>
    JSON.parse(
      stringifyTruncatedResponse({ status: 'success', data: { markdown } })
    ).data.markdown

  test('cuts markdown only above 300 characters', () => {
    expect(getMarkdown('a'.repeat(300))).toBe('a'.repeat(300))
    expect(getMarkdown('a'.repeat(301))).toBe(`${'a'.repeat(300)}…`)
  })

  test('joins a list of matches and accepts missing markdown', () => {
    expect(getMarkdown(['one', 'two'])).toBe('one\n\ntwo')
    expect(getMarkdown()).toBe('')
  })

  test('keeps the other fields and leaves the response unchanged', () => {
    const response = {
      status: 'success',
      data: { title: 'Hi', markdown: 'a'.repeat(400) },
      response: { headers: {} }
    }
    expect(JSON.parse(stringifyTruncatedResponse(response))).toEqual({
      status: 'success',
      data: { title: 'Hi', markdown: `${'a'.repeat(300)}…` }
    })
    expect(response.data.markdown).toHaveLength(400)
  })
})

describe('history', () => {
  beforeEach(() => {
    vi.useFakeTimers({ now: NOW })
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  const CONVERSION = {
    id: 'new',
    markdown: '# New',
    nerdStats: { cache: 'HIT' },
    mqlQuery: 'query',
    responseData: '{}',
    url: 'https://example.com',
    options: OPTIONS
  }

  test.each([null, {}, 'broken'])(
    'recovers when the stored history is %j',
    stored => {
      expect(prependHistoryEntry(stored, CONVERSION)).toEqual([
        {
          id: 'new',
          createdAt: NOW,
          markdown: '# New',
          nerdStats: { cache: 'HIT' },
          mqlQuery: 'query',
          responseData: '{}',
          settings: { ...OPTIONS, url: 'https://example.com' }
        }
      ])
      expect(editHistoryEntry(stored, 'new', '')).toEqual([])
      expect(removeHistoryEntry(stored, 'new')).toEqual([])
    }
  )

  test('keeps the 20 newest entries, newest first', () => {
    const stored = Array.from({ length: 20 }, (_, id) => ({ id }))
    const ids = prependHistoryEntry(stored, CONVERSION).map(({ id }) => id)
    expect(ids).toHaveLength(20)
    expect(ids[0]).toBe('new')
    expect(ids.at(-1)).toBe(18)
  })

  test('edits and removes only the matching entry', () => {
    const first = { id: '1', markdown: 'one' }
    const second = { id: '2', markdown: 'two' }
    expect(editHistoryEntry([first, second], '2', 'edited')).toEqual([
      first,
      { id: '2', markdown: 'edited', edited: true }
    ])
    expect(removeHistoryEntry([first, second], '1')).toEqual([second])
  })

  test('restores saved settings and fills in missing ones', () => {
    const saved = {
      url: 'https://example.com',
      customSelector: 'article',
      adblock: false,
      cache: false,
      meta: false,
      waitForLoad: true
    }
    expect(getHistoryOptions(saved)).toEqual(saved)
    expect(getHistoryOptions({ url: saved.url })).toEqual({
      ...OPTIONS,
      url: saved.url
    })
  })

  test('names the file after the site, or uses a default name', () => {
    const getName = url => getHistoryFilename({ settings: { url } })
    expect(getName('https://www.example.com/blog')).toBe('example.com.md')
    expect(getName('not a url')).toBe('markdown.md')
    expect(getHistoryFilename({})).toBe('markdown.md')
  })
})
