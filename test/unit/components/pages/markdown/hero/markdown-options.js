import { describe, expect, test } from 'vitest'

import {
  DEFAULT_MARKDOWN_TOGGLES,
  isToggleChecked,
  isToggleDisabled,
  markdownParameter,
  markdownQueryFlags,
  markdownText
} from '../../../../../../src/components/pages/markdown/hero/markdown-options'

describe('with every option on', () => {
  test('asks for plain markdown', () => {
    expect(markdownParameter(DEFAULT_MARKDOWN_TOGGLES)).toBe(true)
    expect(markdownQueryFlags(DEFAULT_MARKDOWN_TOGGLES)).toBe('markdown')
  })

  test('treats missing options as on', () => {
    expect(markdownParameter(undefined)).toBe(true)
    expect(markdownQueryFlags({})).toBe('markdown')
  })
})

describe('with options turned off', () => {
  const options = { toc: false, images: true, links: false }

  test('sends only the ones turned off, as false', () => {
    expect(markdownParameter(options)).toEqual({ toc: false, links: false })
  })

  test('uses the documented dot notation in the query', () => {
    expect(markdownQueryFlags(options)).toBe(
      'markdown.toc=false&markdown.links=false'
    )
  })

  test('ignores keys that are not markdown options', () => {
    expect(markdownParameter({ cache: false })).toBe(true)
  })
})

describe('chunk mode', () => {
  const chunked = { ...DEFAULT_MARKDOWN_TOGGLES, chunk: true }

  test('is off by default', () => {
    expect(DEFAULT_MARKDOWN_TOGGLES.chunk).toBe(false)
  })

  test('sends chunk=true and nothing about the table of contents', () => {
    expect(markdownParameter(chunked)).toEqual({ chunk: true })
    expect(markdownQueryFlags(chunked)).toBe('markdown.chunk=true')
    expect(markdownQueryFlags({ ...chunked, toc: false, images: false })).toBe(
      'markdown.images=false&markdown.chunk=true'
    )
  })

  test('shows the table of contents unchecked and disabled', () => {
    expect(isToggleDisabled('toc', chunked)).toBe(true)
    expect(isToggleChecked('toc', chunked)).toBe(false)
    expect(isToggleDisabled('images', chunked)).toBe(false)
    expect(isToggleChecked('images', chunked)).toBe(true)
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
