import { describe, expect, test } from 'vitest'

import {
  getApiQuery,
  getDefaultLanguage,
  getEditorHeight,
  getSnippetHeight
} from '../../../../../../src/components/patterns/MultiCodeEditor/interactive/editor-state'

describe('getDefaultLanguage', () => {
  test('prefers JavaScript, then the first language, then none', () => {
    expect(getDefaultLanguage(['cURL', 'JavaScript'])).toBe('JavaScript')
    expect(getDefaultLanguage(['cURL', 'Python'])).toBe('cURL')
    expect(getDefaultLanguage([])).toBe('')
  })
})

describe('getApiQuery', () => {
  test('encodes the url, serializes objects and never leaks the API key', () => {
    const query = getApiQuery({
      url: 'https://example.com/?a=1&b=2',
      mqlOpts: {
        apiKey: 'secret',
        meta: false,
        filter: null,
        screenshot: { fullPage: true }
      }
    })
    expect(query).toContain('url=https%3A%2F%2Fexample.com%2F%3Fa%3D1%26b%3D2')
    expect(query).not.toContain('secret')
    expect(Object.fromEntries(new URLSearchParams(query))).toEqual({
      url: 'https://example.com/?a=1&b=2',
      meta: 'false',
      filter: 'null',
      screenshot: '{"fullPage":true}'
    })
  })
})

describe('getEditorHeight', () => {
  test('doubles when expanded', () => {
    expect(getEditorHeight({ height: 180, isExpanded: false })).toBe('298px')
    expect(getEditorHeight({ height: 180, isExpanded: true })).toBe('596px')
  })
})

describe('getSnippetHeight', () => {
  test('grows with the snippet, so long examples do not scroll', () => {
    const heightOf = lines =>
      parseInt(
        getSnippetHeight({
          snippet: Array(lines).fill('a').join('\n'),
          isExpanded: false
        }),
        10
      )
    expect(heightOf(1)).toBe(180)
    expect(heightOf(40)).toBeGreaterThan(40 * 29)
  })
})
