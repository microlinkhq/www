import { describe, expect, test } from 'vitest'
import {
  currentViewText,
  responseBodyText,
  showResponseFade
} from '../../../../../../src/components/patterns/MultiCodeEditor/interactive/hooks.js'

const bytes = new Uint8Array([1, 2, 3])

describe('showResponseFade', () => {
  test('shows the fade when the response or its content type is missing', () => {
    expect(showResponseFade(null)).toBe(true)
    expect(showResponseFade({})).toBe(true)
    expect(showResponseFade({ headers: undefined })).toBe(true)
    expect(showResponseFade({ headers: {} })).toBe(true)
    expect(
      showResponseFade({ headers: { 'content-type': 'application/json' } })
    ).toBe(true)
  })

  test('hides the fade for an image', () => {
    expect(showResponseFade({ headers: { 'content-type': 'image/png' } })).toBe(
      false
    )
    expect(showResponseFade({ headers: { 'content-type': 'IMAGE/PNG' } })).toBe(
      false
    )
  })
})

describe('currentViewText', () => {
  test.each(['body', 'headers'])(
    'copies the snippet while the %s tab asks to sign in',
    activeView => {
      const responseData = { signInRequired: true, headers: {} }
      expect(currentViewText({ activeView, code: 'fn()', responseData })).toBe(
        'fn()'
      )
    }
  )

  test('returns the code, an empty body, and sorted headers', () => {
    expect(
      currentViewText({ activeView: 'code', code: 'fn()', responseData: null })
    ).toBe('fn()')
    expect(
      currentViewText({ activeView: 'body', code: 'fn()', responseData: null })
    ).toBe('')
    expect(
      currentViewText({
        activeView: 'body',
        code: 'fn()',
        responseData: { body: bytes, headers: {} }
      })
    ).toBe('Binary content ()\nSize: 3 bytes')
    expect(
      currentViewText({
        activeView: 'headers',
        code: '',
        responseData: null
      })
    ).toBe('')
    expect(
      currentViewText({
        activeView: 'headers',
        code: '',
        responseData: { headers: { b: '2', a: '1' } }
      })
    ).toBe('a: 1\nb: 2')
    expect(
      currentViewText({ activeView: 'other', code: 'fn()', responseData: null })
    ).toBe('')
  })
})

describe('responseBodyText', () => {
  test('describes a response that has no content type', () => {
    expect(responseBodyText({ body: bytes, headers: {} })).toBe(
      'Binary content ()\nSize: 3 bytes'
    )
    expect(responseBodyText({ body: bytes })).toBe(
      'Binary content ()\nSize: 3 bytes'
    )
  })

  test('still rejects an unsupported content type', () => {
    expect(() =>
      responseBodyText({
        body: bytes,
        headers: { 'content-type': 'application/pdf' }
      })
    ).toThrow('Unsupported content type: application/pdf')
  })

  test('prints json, text, and image bodies', () => {
    const encode = text => new TextEncoder().encode(text)
    expect(
      responseBodyText({
        body: encode('{"status":"success","data":{"title":"Microlink"}}'),
        headers: { 'content-type': 'application/json; charset=utf-8' }
      })
    ).toBe('{\n  "title": "Microlink"\n}')
    expect(
      responseBodyText({
        body: encode('not json'),
        headers: { 'content-type': 'application/json' }
      })
    ).toBe('not json')
    expect(
      responseBodyText({
        body: encode('hello'),
        headers: { 'content-type': 'text/html' }
      })
    ).toBe('hello')
    expect(
      responseBodyText({
        body: bytes,
        headers: { 'content-type': 'IMAGE/PNG' }
      })
    ).toBe('Image content (image/png)\nSize: 3 bytes')
  })
})
