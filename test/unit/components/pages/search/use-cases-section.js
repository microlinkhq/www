import React from 'react'
import { expect, test, vi } from 'vitest'

import UseCasesSection from '../../../../../src/components/pages/search/UseCasesSection'
import { htmlToMarkdown } from '../../../../../src/helpers/html-to-markdown'
import { headingsOf } from '../../../../utils/headings'
import { renderMarkup } from '../../../../utils/render-markup'

vi.mock('styles/main.scss', () => ({}))

const markup = renderMarkup(<UseCasesSection />)
const heading = (markup.match(/<h2\b[^>]*>[\s\S]*?<\/h2>/) || [])[0]

test('the recipes title breaks between its two halves', () => {
  expect(heading).toMatch(/One search job,\s*<br\s*\/?>\s*one recipe\./)
  expect(headingsOf(markup)).toContainEqual({
    level: 2,
    text: 'One search job, one recipe.'
  })
})

test('the recipes title stays one markdown heading', () => {
  expect(
    htmlToMarkdown({
      html: heading,
      selectors: ['body'],
      url: 'https://microlink.io/search'
    })
  ).toBe('## One search job, one recipe.\n')
})
