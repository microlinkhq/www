import { describe, expect, test } from 'vitest'

import {
  brandVars,
  composerHtml
} from '../../../../../../src/components/pages/home/hero/composer-html'

const render = (...segments) => composerHtml(segments, { caret: false })

describe('composerHtml', () => {
  test('wraps the action in editable text', () => {
    expect(render({ type: 'action', text: 'generate PDF' })).toBe(
      '<span data-action-tag>generate PDF</span>'
    )
  })

  test('locks the domain in one chip that starts with its text', () => {
    expect(render({ type: 'url', text: 'apple.com' })).toMatch(
      /^<span data-url-tag contenteditable="false">apple\.com<span data-url-action /
    )
  })

  test('keeps the order and leaves plain text unwrapped', () => {
    const html = render(
      { type: 'text', text: 'please ' },
      { type: 'action', text: 'get HTML' },
      { type: 'text', text: ' now' }
    )
    expect(html).toBe('please <span data-action-tag>get HTML</span> now')
  })

  test.each(['text', 'action', 'url'])('escapes HTML typed as %s', type => {
    const html = render({ type, text: '<img src=x>&' })
    expect(html).not.toContain('<img')
    expect(html).toContain('&lt;img src=x&gt;&amp;')
  })

  test('draws the fake caret last, and only when asked', () => {
    const segments = [{ type: 'text', text: 'a' }]
    expect(composerHtml(segments, { caret: true })).toBe(
      'a<span data-caret aria-hidden="true"></span>'
    )
    expect(composerHtml(segments, { caret: false })).toBe('a')
  })
})

describe('brandVars', () => {
  const icon = 'https://unavatar.io/domain/apple.com'

  test('sets the icon and the tint', () => {
    const tint = { color: '#111', background: '#eee', border: '#ccc' }
    expect(brandVars({ icon, tint })).toEqual({
      '--brand-icon': `url("${icon}")`,
      '--brand-color': '#111',
      '--brand-background': '#eee',
      '--brand-border': '#ccc'
    })
  })

  test('sets only the icon without a tint, and nothing without a brand', () => {
    expect(brandVars({ icon, tint: null })).toEqual({
      '--brand-icon': `url("${icon}")`
    })
    expect(brandVars(null)).toEqual({})
  })
})
