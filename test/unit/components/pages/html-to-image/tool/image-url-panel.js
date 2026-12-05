import { createElement } from 'react'
import { describe, expect, test, vi } from 'vitest'

import {
  BUILD_FAILED_HINT,
  EMPTY_URL_HINT,
  ImageUrlPanel,
  NO_VARIABLES_HINT,
  TOO_LARGE_HINT,
  submitOnEnter,
  urlHint
} from '../../../../../../src/components/pages/html-to-image/tool/image-url-panel'
import { renderMarkup } from '../../../../../utils/render-markup'

vi.mock(
  'components/patterns/MultiCodeEditor/MultiCodeEditorInteractive',
  () => ({
    default: ({ mqlCode }) =>
      createElement('pre', { 'data-mql': true }, JSON.stringify(mqlCode))
  })
)

const URL = 'https://api.microlink.io/?url=https%3A%2F%2Fexample.com%2F'
const MQL_CODE = {
  url: 'https://example.com/?title=Hello',
  screenshot: { type: 'png' },
  embed: 'screenshot.url'
}

const renderPanel = props =>
  renderMarkup(
    createElement(ImageUrlPanel, {
      html: '<h1>{{title}}</h1><p>{{tag}}</p>',
      values: { title: 'Hello' },
      url: URL,
      mqlCode: MQL_CODE,
      tooLarge: false,
      changeValue: () => {},
      onSubmit: () => {},
      ...props
    })
  )

const copyButton = markup =>
  markup.match(/<button[^>]*>[\s\S]*?Copy URL[\s\S]*?<\/button>/)[0]

describe('ImageUrlPanel', () => {
  test('renders one named field per placeholder, with its current value', () => {
    const markup = renderPanel()
    expect(markup).toMatch(/<input[^>]*name="title"[^>]*value="Hello"/)
    expect(markup).toMatch(/<input[^>]*name="tag"[^>]*value=""/)
    expect(markup).toContain('placeholder="{{tag}}"')
  })

  test('shows the request in the code editor, the URL ready to copy and a link to the embed docs', () => {
    const markup = renderPanel()
    expect(markup).toContain('data-mql')
    expect(markup).toContain('screenshot.url')
    expect(copyButton(markup)).not.toMatch(/disabled/)
    expect(markup).toContain('href="/docs/api/parameters/embed"')
    expect(markup).toMatch(/aria-live="polite"[^>]*><\/div>/)
  })

  test('a variable named like an object method starts empty, as the preview shows it', () => {
    const markup = renderPanel({
      html: '{{constructor}}{{toString}}{{__proto__}}',
      values: {}
    })
    for (const name of ['constructor', 'toString', '__proto__']) {
      expect(markup).toMatch(
        new RegExp(`<input[^>]*name="${name}"[^>]*value=""`)
      )
    }
  })

  test('explains how to add a variable when the HTML has none', () => {
    const markup = renderPanel({ html: '<h1>Static</h1>' })
    expect(markup).toContain(NO_VARIABLES_HINT)
    expect(markup).not.toMatch(/<input/)
  })

  test('a URL the browser could not build says so and cannot be copied', () => {
    const markup = renderPanel({ url: '', mqlCode: null, failed: true })
    expect(markup).toMatch(
      new RegExp(`aria-live="polite"[^>]*>${BUILD_FAILED_HINT.split('.')[0]}`)
    )
    expect(markup).not.toContain('data-mql')
    expect(copyButton(markup)).toMatch(/disabled/)
  })

  test('a URL too large to send says so and cannot be copied', () => {
    const markup = renderPanel({ url: '', mqlCode: null, tooLarge: true })
    expect(markup).toContain(TOO_LARGE_HINT.split('.')[0])
    expect(markup).not.toContain('data-mql')
    expect(copyButton(markup)).toMatch(/disabled/)
  })
})

describe('the image URL hint', () => {
  test('replaces a code editor still showing the previous request', () => {
    const markup = renderPanel({ html: '  ', url: '' })
    expect(markup).toContain(EMPTY_URL_HINT)
    expect(markup).not.toContain('data-mql')
  })
})

describe('urlHint', () => {
  test('asks for HTML first, then reports a URL that is too large', () => {
    expect(urlHint({ html: '  ', tooLarge: true })).toBe(EMPTY_URL_HINT)
    expect(urlHint({ html: '<p>x</p>', tooLarge: true })).toBe(TOO_LARGE_HINT)
    expect(urlHint({ html: '<p>x</p>', tooLarge: false })).toBe('')
  })

  test('a URL the browser could not build says so, after the empty and too large hints', () => {
    expect(urlHint({ html: '  ', failed: true })).toBe(EMPTY_URL_HINT)
    expect(urlHint({ html: '<p>x</p>', tooLarge: true, failed: true })).toBe(
      TOO_LARGE_HINT
    )
    expect(urlHint({ html: '<p>x</p>', failed: true })).toBe(BUILD_FAILED_HINT)
  })
})

describe('submitOnEnter', () => {
  test('Enter in a value field generates the image, except when it confirms an IME candidate', () => {
    const onSubmit = vi.fn()
    const preventDefault = vi.fn()
    submitOnEnter(onSubmit)({ key: 'Enter', preventDefault })
    submitOnEnter(onSubmit)({ key: 'a', preventDefault })
    submitOnEnter(onSubmit)({
      key: 'Enter',
      nativeEvent: { isComposing: true },
      preventDefault
    })
    expect(onSubmit).toHaveBeenCalledTimes(1)
    expect(preventDefault).toHaveBeenCalledTimes(1)
  })
})
