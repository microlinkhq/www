import React from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, test } from 'vitest'

import { PostTitle } from '../../../../../src/components/pages/blog/post-title'

const render = title => renderToStaticMarkup(<PostTitle>{title}</PostTitle>)

const getText = html => html.replace(/<[^>]+>/g, '')

describe('PostTitle', () => {
  test.each([
    ['How one Chrome flag made GPU-less WebGL screenshots', 'GPU-less'],
    ['Product brief #7: docs portal, production-ready MQL', 'production-ready'],
    ['From 1.7M page-visible calls to 14.6K', 'page-visible']
  ])('keeps the hyphenated word of "%s" on one line', (title, word) => {
    const html = render(title)
    expect(html).toContain(`<span style="white-space:nowrap">${word}</span>`)
    expect(html.match(/nowrap/g)).toHaveLength(1)
    expect(getText(html)).toBe(title)
  })

  test('lets a title without hyphenated words wrap between any words', () => {
    const title = 'How we improved animated screenshots'
    expect(render(title)).toBe(`<span>${title}</span>`)
  })

  test('breaks the line after a colon', () => {
    expect(render('Product brief #7: docs portal')).toContain('<br/>')
  })
})
