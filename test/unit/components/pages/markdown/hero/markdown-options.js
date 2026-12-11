import { describe, expect, test } from 'vitest'

import { defaultToggleValues } from '../../../../../../src/helpers/option-toggles'
import {
  MARKDOWN_TOGGLES,
  markdownParams,
  markdownQuery,
  markdownText
} from '../../../../../../src/components/pages/markdown/hero/markdown-options'

const DEFAULTS = defaultToggleValues(MARKDOWN_TOGGLES)
const URL = 'https://example.com/a?b=1'
const query = values =>
  Object.fromEntries(new URLSearchParams(markdownQuery(URL, values)))

describe('with every option at its default', () => {
  test('asks for plain markdown, without the page metadata', () => {
    expect(markdownParams(DEFAULTS)).toEqual({ markdown: true, meta: false })
    expect(markdownQuery(URL, DEFAULTS)).toBe(
      `markdown&meta=false&url=${encodeURIComponent(URL)}`
    )
  })

  test('chunks are off', () => {
    expect(DEFAULTS).toEqual({
      toc: true,
      images: true,
      links: true,
      chunk: false
    })
  })
})

describe('with options turned off', () => {
  const values = { ...DEFAULTS, toc: false, links: false }

  test('sends only those, as false', () => {
    expect(markdownParams(values)).toEqual({
      markdown: { toc: false, links: false },
      meta: false
    })
  })

  test('uses the documented dot notation in the query', () => {
    expect(query(values)).toEqual({
      'markdown.toc': 'false',
      'markdown.links': 'false',
      meta: 'false',
      url: URL
    })
  })
})

describe('chunk mode', () => {
  const chunked = { ...DEFAULTS, chunk: true }

  test('sends chunk=true and nothing about the table of contents', () => {
    expect(query(chunked)).toEqual({
      'markdown.chunk': 'true',
      meta: 'false',
      url: URL
    })
    expect(query({ ...chunked, toc: false, images: false })).toEqual({
      'markdown.images': 'false',
      'markdown.chunk': 'true',
      meta: 'false',
      url: URL
    })
  })
})

describe('markdownText', () => {
  test('keeps a string as it is', () => {
    expect(markdownText('# Hi')).toBe('# Hi')
  })

  test('opens every chunk with its position and token count', () => {
    expect(
      markdownText([
        { text: 'intro', tokens: 12, headings: [] },
        { text: '## Next\n\nbody', tokens: 30, headings: ['Next'] }
      ])
    ).toBe(
      '<!-- chunk 1 of 2 · 12 tokens -->\n\nintro\n\n' +
        '<!-- chunk 2 of 2 · 30 tokens -->\n\n## Next\n\nbody'
    )
  })

  test('an empty chunk list is empty text', () => {
    expect(markdownText([])).toBe('')
  })

  test('any other value is shown as JSON', () => {
    expect(markdownText({ a: 1 })).toBe('{"a":1}')
  })
})
