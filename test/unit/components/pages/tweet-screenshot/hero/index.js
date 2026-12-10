import React from 'react'
import { beforeEach, describe, expect, test, vi } from 'vitest'

import { renderMarkup } from '../../../../../utils/render-markup'
import { Hero } from '../../../../../../src/components/pages/tweet-screenshot/hero'
import { CapturePlaceholder } from '../../../../../../src/components/pages/tweet-screenshot/result'

vi.mock(
  '../../../../../../src/components/pages/tweet-screenshot/hero/use-tweet-screenshot-state',
  () => ({ useTweetScreenshotState: () => globalThis.__heroState })
)

const IDLE = {
  inputUrl: '',
  inputError: '',
  currentUrl: '',
  theme: 'light',
  result: null,
  error: null,
  isLoading: false,
  handleSubmit () {},
  handleChange () {},
  handleKeyDown () {},
  handleBlur () {},
  handleTheme () {},
  handleExample () {},
  retry () {}
}

const FOUND = {
  found: true,
  id: '20',
  theme: 'light',
  image: 'https://iad.microlink.io/card.png',
  name: 'NASA',
  handle: '@NASA',
  width: 1096,
  height: 446
}

const statusOf = html => html.match(/role="status"[^>]*>([\s\S]*?)<\/div>/)[1]

const render = state => {
  globalThis.__heroState = { ...IDLE, ...state }
  return renderMarkup(<Hero />)
}

describe('tweet screenshot Hero', () => {
  beforeEach(() => {
    delete globalThis.__heroState
  })

  test('shows no error, status, placeholder or result while idle', () => {
    const html = render({})
    expect(html).not.toContain('post-url-error')
    expect(html).not.toContain('role="alert"')
    expect(statusOf(html)).toBe('')
    expect(html).not.toContain(renderMarkup(<CapturePlaceholder />))
    expect(html).not.toContain('Download PNG')
  })

  test('ties an input error to the field', () => {
    const html = render({ inputError: 'Paste the link to a post on X.' })
    expect(html).toContain('aria-describedby="post-url-error"')
    expect(html).toMatch(
      /id="post-url-error" role="alert"[^>]*>Paste the link to a post on X\.</
    )
  })

  test('announces a capture and holds its place while loading', () => {
    const html = render({ isLoading: true })
    expect(statusOf(html)).toBe('Capturing the post…')
    expect(html).toContain(renderMarkup(<CapturePlaceholder />))
  })

  test('announces and shows a captured post', () => {
    const html = render({
      result: FOUND,
      currentUrl: 'x.com/NASA/status/20'
    })
    expect(statusOf(html)).toBe('Screenshot ready: post by NASA.')
    expect(html).toContain('Download PNG')
    expect(html).not.toContain(renderMarkup(<CapturePlaceholder />))
  })

  test('shows a capture failure with its message', () => {
    const html = render({
      error: { code: 'EFAILED', message: 'The capture timed out.' }
    })
    expect(html).toContain('The capture timed out.')
  })
})
