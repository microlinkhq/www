import { describe, expect, test, vi } from 'vitest'

import {
  ProductInformation,
  getFaqQuestions
} from '../../../../../src/components/pages/markdown/product-information'
import toPlainText from '../../../../../src/components/patterns/Faq/to-plain-text'
import { Head } from '../../../../../src/pages/markdown'

vi.mock('components/elements/Meta/Meta', () => ({ default: () => null }))
vi.mock('components/patterns/Layout', () => ({ default: () => null }))
vi.mock('components/patterns/OpenSource', () => ({
  default: () => null,
  getRepoStars: () => 0
}))
vi.mock('components/pages/markdown/capabilities', () => ({
  Capabilities: () => null
}))
vi.mock('components/pages/markdown/sources', () => ({ Sources: () => null }))
vi.mock('components/pages/markdown/chunks', () => ({ Chunks: () => null }))
vi.mock('components/pages/markdown/options', () => ({ Options: () => null }))
vi.mock('components/patterns/Clients', () => ({ Clients: () => null }))
vi.mock('components/pages/markdown/code-example', () => ({
  CodeExample: () => null
}))
vi.mock('components/pages/markdown/cta', () => ({ CallToAction: () => null }))
vi.mock('components/pages/markdown/hero', () => ({ Hero: () => null }))
vi.mock('components/pages/markdown/playground', () => ({
  Playground: () => null
}))
vi.mock('components/pages/markdown/pricing', () => ({ Pricing: () => null }))
vi.mock('components/pages/markdown/use-cases', () => ({
  UseCases: () => null
}))
vi.mock('components/pages/markdown/timings', () => ({ Timings: () => null }))
vi.mock('components/pages/markdown/token-savings', () => ({
  TokenSavings: () => null
}))

const visibleFaq = ProductInformation().props.questions.map(
  ({ question, answer }) => ({ question, text: toPlainText(answer) })
)

const structuredFaq = Head()
  .props.structured['@graph'].find(node => node['@type'] === 'FAQPage')
  .mainEntity.map(({ name, acceptedAnswer }) => ({
    question: name,
    text: acceptedAnswer.text
  }))

describe('markdown page FAQ', () => {
  test('builds the questions once', () => {
    expect(getFaqQuestions()).toBe(getFaqQuestions())
  })

  test('structured data matches the visible answers', () => {
    expect(structuredFaq).toEqual(visibleFaq)
  })

  test('the comparison says that a crawl reaches pages outside the sitemap', () => {
    const { text } = visibleFaq.find(({ question }) =>
      question.startsWith('How does Microlink compare')
    )
    expect(text).toContain('Each request converts one URL')
    expect(text).toContain(
      'follows links to pages it leaves out when you set a depth'
    )
    expect(text).not.toContain('Choose a crawler')
    expect(text).toContain('use Microlink Search')
    expect(text).toContain('Jina Reader')
  })
})
