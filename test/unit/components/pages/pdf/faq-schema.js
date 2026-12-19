import { describe, expect, test, vi } from 'vitest'

import {
  ProductInformation,
  getFaqQuestions
} from '../../../../../src/components/pages/pdf/product-information'
import toPlainText from '../../../../../src/components/patterns/Faq/to-plain-text'
import { Head } from '../../../../../src/pages/pdf'

vi.mock('components/patterns/Features/Features', () => ({
  default: () => null
}))
vi.mock('components/patterns/Layout', () => ({ default: () => null }))
vi.mock('components/pages/pdf/price-per-document', async importOriginal => ({
  ...(await importOriginal()),
  PricePerDocument: () => null
}))
vi.mock('components/pages/pdf/capabilities', () => ({
  Capabilities: () => null
}))
vi.mock('components/patterns/Clients', () => ({ Clients: () => null }))
vi.mock('components/pages/pdf/code-example', () => ({
  CodeExample: () => null
}))
vi.mock('components/pages/pdf/cta', () => ({ CallToAction: () => null }))
vi.mock('components/pages/pdf/hero', () => ({ Hero: () => null }))
vi.mock('components/pages/pdf/playground', () => ({ Playground: () => null }))
vi.mock('components/patterns/ProductStory/pricing', () => ({
  ProductPricing: () => null
}))
vi.mock('components/pages/pdf/use-cases', () => ({ UseCases: () => null }))
vi.mock('components/pages/pdf/timings', () => ({ Timings: () => null }))
vi.mock('components/patterns/OpenSource', () => ({
  default: () => null,
  getRepoStars: () => 0
}))
vi.mock('components/elements/Meta/Meta', () => ({ default: () => null }))

const visibleFaq = ProductInformation().props.questions.map(
  ({ question, answer }) => ({ question, text: toPlainText(answer) })
)

const graph = Head().props.structured['@graph']

describe('pdf page FAQ', () => {
  test('opens with a definition of the product', () => {
    expect(visibleFaq[0].question).toBe('What is a URL to PDF API?')
    expect(visibleFaq[0].text).toMatch(/^A URL to PDF API is a web service/)
    expect(visibleFaq[0].text).toContain(
      'https://api.microlink.io?url=https://example.com&pdf=true'
    )
    expect(visibleFaq[0].text).toContain('embed=pdf.url')
  })

  test('names the free plan in the words people search for', () => {
    expect(visibleFaq.map(({ question }) => question)).toContain(
      'Is there a free URL to PDF API?'
    )
  })

  test('builds the questions once', () => {
    expect(getFaqQuestions()).toBe(getFaqQuestions())
  })

  test('structured data matches the visible answers', () => {
    const { mainEntity } = graph.find(node => node['@type'] === 'FAQPage')
    expect(
      mainEntity.map(({ name, acceptedAnswer }) => ({
        question: name,
        text: acceptedAnswer.text
      }))
    ).toEqual(visibleFaq)
  })

  test('keeps the product itself in the structured data', () => {
    expect(graph.map(node => node['@type'])).toEqual([
      'SoftwareApplication',
      'FAQPage'
    ])
    expect(graph.find(node => node['@type'] === 'FAQPage')['@id']).toBe(
      'https://microlink.io/pdf#faq'
    )
  })
})
