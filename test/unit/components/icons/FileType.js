import React from 'react'
import { describe, expect, test } from 'vitest'

import { FileType } from '../../../../src/components/icons/FileType'
import { renderMarkup } from '../../../utils/render-markup'

const render = type => renderMarkup(<FileType type={type} />)
const tintOf = html => html.match(/<rect[^>]*fill="([^"]+)"/)?.[1]
const glyphOf = html => html.match(/<path fill="#fff" d="([^"]+)"/)?.[1]
const labelOf = html => html.match(/aria-label="([^"]+)"/)[1]

const TYPES = ['pdf', 'xlsx', 'docx', 'pptx', 'csv', 'json', 'html', 'txt']

describe('FileType', () => {
  test.each(TYPES)('%s has its own label on a tinted bar', type => {
    const html = render(type)
    expect(labelOf(html)).toBe(`${type.toUpperCase()} file`)
    expect(tintOf(html)).toMatch(/^#[0-9A-F]{6}$/)
    expect(glyphOf(html)).toMatch(/\d/)
    const glyphs = TYPES.map(name => glyphOf(render(name)))
    expect(new Set(glyphs).size).toBe(TYPES.length)
  })

  test('the Office types keep their usual colors', () => {
    const [red, green, blue] = ['pdf', 'xlsx', 'docx'].map(type =>
      tintOf(render(type))
        .match(/[0-9A-F]{2}/g)
        .map(channel => parseInt(channel, 16))
    )
    expect(Math.max(...red)).toBe(red[0])
    expect(Math.max(...green)).toBe(green[1])
    expect(Math.max(...blue)).toBe(blue[2])
  })

  test('ignores the case of the type', () => {
    expect(render('PDF')).toBe(render('pdf'))
  })

  test.each(['zip', undefined])('%s is drawn as a plain document', type => {
    const html = render(type)
    expect(labelOf(html)).toBe('Document')
    expect(tintOf(html)).toBeUndefined()
  })
})
