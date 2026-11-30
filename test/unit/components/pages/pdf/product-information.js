import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, test, vi } from 'vitest'

import { ProductInformation } from '../../../../../src/components/pages/pdf/product-information'
import toPlainText from '../../../../../src/components/patterns/Faq/to-plain-text'

vi.mock('components/elements/Link', () => ({
  Link: ({ href, children }) => createElement('a', { href }, children)
}))

const answerTo = title =>
  ProductInformation().props.questions.find(
    ({ question }) => question === title
  )?.answer

describe('pdf page FAQ', () => {
  const answer = answerTo(
    'When should I choose Microlink to turn a URL into a PDF?'
  )
  const text = toPlainText(answer)

  test('the answer starts with when to choose Microlink', () => {
    expect(text).toMatch(
      /^Choose Microlink when your page has a URL on the public internet and you don’t want to run a browser yourself\./
    )
  })

  test('the answer says what Microlink does before printing', () => {
    expect(text).toContain(
      'Microlink loads the page, runs its JavaScript, and can wait for an element before printing.'
    )
    expect(text).toContain(
      'You can set the page size, margins, and orientation.'
    )
    expect(text).toContain(
      'If the page needs a login, use an API key and forward your session cookie or token from your server.'
    )
  })

  test('the answer says when another kind of tool fits better', () => {
    expect(text).toContain(
      'Choose a tool that accepts HTML when your document has no URL. Microlink needs a URL and doesn’t accept raw HTML.'
    )
    expect(text).toContain(
      'Choose self-hosted software for pages on a private network. Microlink rejects private IP addresses.'
    )
    expect(text).toContain(
      'Choose a browser automation tool to complete steps across several pages before printing.'
    )
    expect(text).toContain(
      'Choose software that exports PDF/A when you need that format. Microlink doesn’t create PDF/A files.'
    )
  })

  test('the managed browser answer says the URL must be public', () => {
    expect(
      toPlainText(
        answerTo('Do I need to manage my own Headless Chrome instances?')
      )
    ).toContain(
      'the easiest way to convert any public URL to PDF without maintaining Puppeteer or Playwright on your own servers.'
    )
  })

  test('the answer links to the docs behind its claims', () => {
    const html = renderToStaticMarkup(answer)
    expect(html).toContain('href="/docs/api/parameters/waitForSelector"')
    expect(html).toContain('href="/docs/guides/pdf/page-size-and-layout"')
    expect(html).toContain('href="/docs/guides/pdf/private-pages"')
    expect(html).toContain('href="/docs/api/basics/error-codes#eforbiddenurl"')
  })

  test('JavaScript that changes the PDF runs through scripts, not functions', () => {
    const domAnswer = answerTo(
      'Can I interact with the DOM or run scripts before generating the PDF?'
    )
    const domText = toPlainText(domAnswer)
    const html = renderToStaticMarkup(domAnswer)
    expect(domText).toContain(
      'Yes. Run your own JavaScript in the page with the scripts parameter, or use native parameters for page preparation to scroll, click, wait for selectors, and inject custom CSS before PDF generation.'
    )
    expect(domText).toContain(
      'Microlink is built to handle complex, dynamic SPA rendering and produce pixel-perfect PDF documents from any public URL.'
    )
    expect(html).toContain('href="/docs/guides/pdf/page-preparation"')
    expect(html).toContain('href="/docs/api/parameters/scripts"')
    expect(html).not.toContain('href="/docs/guides/function"')
  })
})
