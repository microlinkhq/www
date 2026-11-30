import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, test, vi } from 'vitest'

import { ProductInformation } from '../../../../../src/components/pages/pdf/product-information'
import toPlainText from '../../../../../src/components/patterns/Faq/to-plain-text'

vi.mock('components/elements/Link', () => ({
  Link: ({ href, children }) => createElement('a', { href }, children)
}))

const answerTo = prefix =>
  ProductInformation().props.questions.find(({ question }) =>
    question.startsWith(prefix)
  )?.answer

describe('pdf page FAQ', () => {
  const answer = answerTo('When should I choose Microlink')
  const text = toPlainText(answer)

  test('the answer starts with when to choose Microlink', () => {
    expect(text).toMatch(/^Choose Microlink when your page has a URL/)
  })

  test('the answer says when another kind of tool fits better', () => {
    expect(text).toContain('Choose a tool that accepts HTML')
    expect(text).toContain('Choose self-hosted software')
    expect(text).toContain('Choose a browser automation tool')
    expect(text).toContain('Choose software that exports PDF/A')
  })

  test('the answer links to the docs behind its claims', () => {
    const html = renderToStaticMarkup(answer)
    expect(html).toContain('href="/docs/api/parameters/waitForSelector"')
    expect(html).toContain('href="/docs/guides/pdf/page-size-and-layout"')
    expect(html).toContain('href="/docs/guides/pdf/private-pages"')
    expect(html).toContain('href="/docs/api/basics/error-codes#eforbiddenurl"')
  })

  test('JavaScript that changes the PDF runs through scripts, not functions', () => {
    const html = renderToStaticMarkup(answerTo('Can I interact with the DOM'))
    expect(html).toContain('href="/docs/api/parameters/scripts"')
    expect(html).not.toContain('href="/docs/guides/function"')
  })
})
