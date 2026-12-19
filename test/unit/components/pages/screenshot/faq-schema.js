import { describe, expect, test, vi } from 'vitest'

import {
  ProductInformation,
  getFaqQuestions
} from '../../../../../src/components/pages/screenshot/product-information'
import toPlainText from '../../../../../src/components/patterns/Faq/to-plain-text'
import { Head } from '../../../../../src/pages/screenshot'

vi.mock('components/patterns/Features/Features', () => ({
  default: () => null
}))
vi.mock('components/patterns/Layout', () => ({ default: () => null }))
vi.mock('components/pages/screenshot/benchmark', () => ({
  Benchmark: () => null
}))
vi.mock('components/pages/screenshot/capabilities', () => ({
  Capabilities: () => null
}))
vi.mock('components/patterns/Clients', () => ({ Clients: () => null }))
vi.mock('components/pages/screenshot/code-example', () => ({
  CodeExample: () => null
}))
vi.mock('components/pages/screenshot/cta', () => ({ CallToAction: () => null }))
vi.mock('components/pages/screenshot/hero', () => ({ Hero: () => null }))
vi.mock('components/pages/screenshot/playground', () => ({
  Playground: () => null
}))
vi.mock('components/patterns/ProductStory/pricing', () => ({
  ProductPricing: () => null
}))
vi.mock('components/pages/screenshot/use-cases', () => ({
  UseCases: () => null
}))
vi.mock('components/pages/screenshot/timings', () => ({ Timings: () => null }))
vi.mock('components/patterns/OpenSource', () => ({
  default: () => null,
  getRepoStars: () => 0
}))
vi.mock('components/elements/Meta/Meta', () => ({ default: () => null }))

const visibleFaq = ProductInformation().props.questions.map(
  ({ question, answer }) => ({ question, text: toPlainText(answer) })
)

const graph = Head().props.structured['@graph']

describe('screenshot page FAQ', () => {
  test('opens with a definition of the product', () => {
    expect(visibleFaq[0].question).toBe('What is a screenshot API?')
    expect(visibleFaq[0].text).toMatch(/^A screenshot API is a web service/)
    expect(visibleFaq[0].text).toContain(
      'https://api.microlink.io?url=https://example.com&screenshot=true'
    )
    expect(visibleFaq[0].text).toContain('embed=screenshot.url')
  })

  test('names the free plan in the words people search for', () => {
    expect(visibleFaq.map(({ question }) => question)).toContain(
      'Is there a free screenshot API?'
    )
  })

  test('builds the questions once', () => {
    expect(getFaqQuestions()).toBe(getFaqQuestions())
  })

  test('the formats answer lists every image type the API returns', () => {
    const { text } = visibleFaq.find(
      ({ question }) => question === 'What output formats are supported?'
    )
    expect(text).toContain('PNG, JPEG or WebP')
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
      'https://microlink.io/screenshot#faq'
    )
  })
})
