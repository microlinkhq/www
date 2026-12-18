import { describe, expect, test } from 'vitest'

import { SAMPLES } from '../../../../../../src/components/pages/file-conversion/hero/conversion-options'
import {
  MAX_SOURCE_LENGTH,
  conversionResult,
  savedResultOf,
  truncateSource
} from '../../../../../../src/components/pages/file-conversion/hero/conversion-result'

const URL = 'https://example.com/file.docx'

describe('conversionResult', () => {
  test('reads the field of each format', () => {
    expect(conversionResult(URL, 'markdown', { markdown: '# Hi' })).toEqual({
      url: URL,
      format: 'markdown',
      content: '# Hi'
    })
    expect(conversionResult(URL, 'html', { html: '<p>Hi</p>' }).content).toBe(
      '<p>Hi</p>'
    )
    expect(conversionResult(URL, 'text', { text: 'Hi' }).content).toBe('Hi')
    expect(
      conversionResult(URL, 'pdf', { pdf: { url: 'https://cdn/x.pdf' } })
        .content
    ).toBe('https://cdn/x.pdf')
  })

  test('is empty when the format field is missing, blank or not a string', () => {
    expect(conversionResult(URL, 'markdown', {})).toBeNull()
    expect(conversionResult(URL, 'html', { html: '' })).toBeNull()
    expect(conversionResult(URL, 'pdf', { pdf: null })).toBeNull()
    expect(conversionResult(URL, 'text', { text: { value: 'x' } })).toBeNull()
    expect(conversionResult(URL, 'text', undefined)).toBeNull()
  })
})

describe('savedResultOf', () => {
  test('every sample has a saved result in its own format', () => {
    for (const { url, format } of SAMPLES) {
      const saved = savedResultOf(url)
      expect(saved.format).toBe(format)
      expect(saved.content.length).toBeGreaterThan(0)
    }
  })

  test('no saved result for other URLs', () => {
    expect(savedResultOf(URL)).toBeUndefined()
  })
})

describe('truncateSource', () => {
  test('keeps short sources as they are', () => {
    expect(truncateSource('short')).toBe('short')
  })

  test('cuts long sources and marks the cut', () => {
    const long = 'a'.repeat(MAX_SOURCE_LENGTH + 10)
    const cut = truncateSource(long)
    expect(cut.startsWith('a'.repeat(MAX_SOURCE_LENGTH))).toBe(true)
    expect(cut.endsWith('\n…')).toBe(true)
    expect(cut.length).toBe(MAX_SOURCE_LENGTH + 2)
  })
})
