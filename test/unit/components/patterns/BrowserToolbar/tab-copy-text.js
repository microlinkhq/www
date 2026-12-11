import { describe, expect, test } from 'vitest'

import { tabCopy } from '../../../../../src/components/patterns/BrowserToolbar/tab-copy-text'

const API_URL = 'https://api.microlink.io?url=https%3A%2F%2Fexample.com'

const CONTENT = {
  apiUrl: API_URL,
  code: "await mql('https://example.com')",
  response: '{"status":"success"}',
  stats: { 'x-response-time': '1.2s', 'x-cache-status': 'HIT' }
}

describe('tabCopy', () => {
  test('the browser tab copies the API URL', () => {
    expect(tabCopy('browser', CONTENT)).toEqual({
      label: 'Copy API URL',
      text: API_URL
    })
  })

  test('the code tab copies the snippet', () => {
    expect(tabCopy('code', CONTENT)).toEqual({
      label: 'Copy code',
      text: CONTENT.code
    })
  })

  test('the response tab copies the response body', () => {
    expect(tabCopy('response', CONTENT)).toEqual({
      label: 'Copy response',
      text: CONTENT.response
    })
  })

  test('the headers tab copies one header per line under its section', () => {
    const { label, text } = tabCopy('headers', CONTENT)
    expect(label).toBe('Copy headers')
    expect(text).toMatch(/: 1\.2s$/m)
    expect(text).toMatch(/: HIT$/m)
    expect(text.split('\n')[0]).not.toContain(':')
  })

  test('a tab with nothing loaded yet has no text to copy', () => {
    expect(tabCopy('response', { apiUrl: API_URL }).text).toBeNull()
    expect(tabCopy('headers', { apiUrl: API_URL }).text).toBeNull()
    expect(tabCopy('code', { apiUrl: API_URL, code: '' }).text).toBeNull()
  })

  test('a header shown as markup copies as its text', () => {
    const { text } = tabCopy('headers', {
      stats: { 'server-timing': 'fetch;dur=12' }
    })
    expect(text).not.toContain('[object Object]')
    expect(text).toContain('fetch;dur=12')
  })
})
