import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { ThemeProvider } from 'styled-components'
import { describe, expect, test, vi } from 'vitest'

import theme from '../../../../../../src/theme'

vi.mock('components/elements/Box', () => ({
  default: ({ children, css, ...props }) =>
    createElement(
      'div',
      {
        'aria-label': props['aria-label'],
        'data-css': JSON.stringify(css?.({ theme }) ?? css)
      },
      children
    )
}))
vi.mock('components/patterns/ApiError/ErrorModal', () => ({
  ErrorModal: ({ error }) => `modal:${error.message}`
}))
vi.mock('components/patterns/BrowserToolbar/BrowserDetails', () => ({
  BrowserDetails: () => null
}))
vi.mock('components/hook/use-error-modal-focus', () => ({
  useErrorModalFocus: () => {}
}))
vi.mock('components/elements/PdfViewer/PdfViewer', () => ({
  default: ({ src }) => `pdf:${src}`
}))
vi.mock('components/elements/CodeEditor/CodeEditor', () => ({
  Code: ({ language, children }) => `code:${language}:${children}`
}))
vi.mock('components/pages/markdown/shared', () => ({
  MarkdownContentArea: ({ children }) =>
    createElement('article', null, children),
  highlightMarkdown: text => `highlighted:${text}`
}))

const { Viewport } = await import(
  '../../../../../../src/components/pages/file-conversion/hero/viewport'
)

const render = (format, content, props) =>
  renderToStaticMarkup(
    createElement(
      ThemeProvider,
      { theme },
      createElement(Viewport, {
        result: { url: 'https://a.com/f', format, content },
        details: {},
        ...props
      })
    )
  )

describe('file conversion viewport', () => {
  test('puts a PDF on a grey surface', () => {
    expect(render('pdf', 'x')).toContain(theme.colors.gray0)
    expect(render('text', 'x')).not.toContain(theme.colors.gray0)
  })

  test('lays each format out with its own view', () => {
    expect(render('markdown', '# Hi')).toContain('highlighted:# Hi')
    expect(render('text', '\n\n  Hi')).toContain('<article>Hi</article>')
    expect(render('html', 'x')).toContain('code:html:x')
    expect(render('pdf', 'https://cdn/x.pdf')).toContain(
      'pdf:https://cdn/x.pdf'
    )
  })

  test('cuts a long source in every text view', () => {
    const long = 'a'.repeat(40000)
    for (const format of ['markdown', 'text', 'html']) {
      expect(render(format, long)).toContain('a\n…')
    }
  })

  test('names what the region shows', () => {
    expect(render('text', 'Hi')).toContain(
      'aria-label="Converted text of https://a.com/f"'
    )
  })

  test('shows the error modal only with an error', () => {
    expect(render('text', 'Hi')).not.toContain('modal:')
    expect(render('text', 'Hi', { error: { message: 'boom' } })).toContain(
      'modal:boom'
    )
  })
})
