import React from 'react'
import { describe, expect, test, vi } from 'vitest'

import PricingPage, { Head } from '../../../src/pages/pricing'
import { headingsOf } from '../../utils/headings'
import { renderMarkup, textOf } from '../../utils/render-markup'

vi.mock('helpers/template', () => ({ template: code => code }))
vi.mock('components/hook/use-oss-total-stars', () => ({
  useOssTotalStars: () => 0
}))
vi.mock('components/patterns/Layout', () => ({
  default: ({ children }) => children
}))

const PAGE_ONLY_QUESTION = 'Other questions?'
const DISCOUNT = 'with a 10% discount. There are no volume discounts.'

const [faqSection] = renderMarkup(<PricingPage />, { url: '/pricing' }).match(
  /<section id="faq"[\s\S]*?<\/section>/
)
const pageQuestions = headingsOf(faqSection)
  .map(({ text }) => text.replace(/&#x27;/g, "'"))
  .filter(text => text.endsWith('?'))

const { mainEntity } = Head().props.structured.find(
  schema => schema['@type'] === 'FAQPage'
)

describe('pricing FAQ', () => {
  test('the schema lists every question of the page but the contact one', () => {
    expect(pageQuestions.at(-1)).toBe(PAGE_ONLY_QUESTION)
    expect(mainEntity.map(({ name }) => name)).toEqual(
      pageQuestions.slice(0, -1)
    )
  })

  test('every schema answer is plain text', () => {
    for (const { acceptedAnswer } of mainEntity) {
      expect(acceptedAnswer.text).toMatch(/^[^<>]+\.$/)
    }
  })

  test('the page and the schema say the only discount is 10% on annual plans', () => {
    expect(textOf(faqSection)).toContain(DISCOUNT)
    expect(
      mainEntity.filter(({ acceptedAnswer }) =>
        acceptedAnswer.text.includes(DISCOUNT)
      )
    ).toHaveLength(1)
  })

  test('the page and the schema keep their own wording for the DPA', () => {
    const { acceptedAnswer } = mainEntity.find(({ name }) =>
      name.startsWith('Do you sign NDAs')
    )
    expect(acceptedAnswer.text).toContain(
      'our standard DPA is published at https://microlink.io/dpa.'
    )
    expect(textOf(faqSection)).toMatch(/Our standard DPA is published ?\./)
  })
})
