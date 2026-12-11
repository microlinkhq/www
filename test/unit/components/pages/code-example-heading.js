import React from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, test, vi } from 'vitest'

vi.mock(
  'components/patterns/MultiCodeEditor/MultiCodeEditorInteractive',
  () => ({ default: () => null })
)
vi.mock('components/patterns/ArrowLink', () => ({ default: () => null }))

const HEADINGS = {
  markdown: 'URL to Markdown API',
  metadata: 'Metadata API',
  pdf: 'HTML to PDF API',
  screenshot: 'Screenshot API'
}

describe('code example heading', () => {
  test.each(Object.entries(HEADINGS))(
    'names every language on the %s page before they are typed',
    async (page, title) => {
      const { CodeExample } = await import(
        `../../../../src/components/pages/${page}/code-example.js`
      )
      const html = renderToStaticMarkup(<CodeExample currentUrl='' />)
      const [heading] = html.match(/<h2[\s\S]*?<\/h2>/)
      const text = heading
        .replace(/<span[^>]*aria-hidden="true"[\s\S]*$/, '')
        .replace(/<[^>]+>/g, ' ')
        .replace(/&amp;/g, '&')
        .replace(/\s+/g, ' ')
        .trim()

      expect(text).toBe(`${title} in JavaScript, Python, Ruby, PHP & Golang`)
    }
  )
})
