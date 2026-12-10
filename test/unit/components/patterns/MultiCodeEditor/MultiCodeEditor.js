import React from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { ServerStyleSheet, ThemeProvider } from 'styled-components'
import { describe, expect, test } from 'vitest'

import themeSpec from '../../../../../src/theme'

import MultiCodeEditor from '../../../../../src/components/patterns/MultiCodeEditor/MultiCodeEditor'
import { renderMarkup } from '../../../../utils/render-markup'

const LANGUAGES = {
  Express: 'app.get()',
  'Next.js': 'export async function GET () {}',
  Fastify: 'fastify.get()'
}

describe('MultiCodeEditor', () => {
  test('picks the language with the shared segmented control', () => {
    const html = renderMarkup(<MultiCodeEditor languages={LANGUAGES} />)
    expect(html).toMatch(/role="radiogroup"[^>]*aria-label="Code language"/)
    const options = [
      ...html.matchAll(
        /<button[^>]*role="radio"[^>]*aria-checked="(true|false)"[^>]*>([^<]*)/g
      )
    ].map(([, checked, label]) => [label, checked])
    expect(options).toEqual([
      ['Express', 'false'],
      ['Next.js', 'true'],
      ['Fastify', 'false']
    ])
    expect(html).not.toMatch(/<ul\b/)
  })

  test('lets the header grow to the language row instead of clipping it', () => {
    const html = renderMarkup(<MultiCodeEditor languages={LANGUAGES} />)
    const [header] = html.match(/<div[^>]*style="[^"]*"[^>]*>/)
    expect(header).toContain('height:auto')
    expect(header).toContain('min-height:36px')
    expect(header).toContain('padding-top:0')
    expect(header).toContain('padding-bottom:0')
  })

  test('lets the language row scroll when it is wider than the header', () => {
    const sheet = new ServerStyleSheet()
    try {
      const html = renderToStaticMarkup(
        sheet.collectStyles(
          <ThemeProvider theme={themeSpec}>
            <MultiCodeEditor languages={LANGUAGES} />
          </ThemeProvider>
        )
      )
      const css = sheet.getStyleTags()
      const [group] = html.match(/<div[^>]*role="radiogroup"[^>]*>/)
      const [, classes] = group.match(/class="([^"]+)"/)
      const scrolls = classes
        .split(' ')
        .some(name => new RegExp(`\\.${name}\\{[^}]*overflow-x:auto`).test(css))
      expect(scrolls).toBe(true)
    } finally {
      sheet.seal()
    }
  })
})
