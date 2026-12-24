import { expect, test, vi } from 'vitest'

import { ProductInformation } from '../../../../../src/components/pages/metadata/product-information'
import toPlainText from '../../../../../src/components/patterns/Faq/to-plain-text'

vi.mock('components/patterns/Faq/Faq', () => ({ default: () => null }))

const answersMentioningAKey = ProductInformation()
  .props.questions.flatMap(({ text, answer }) => [text, toPlainText(answer)])
  .filter(answer => answer?.includes('x-api-key'))

test('sends a reader with a key to the pro endpoint', () => {
  expect(answersMentioningAKey).toHaveLength(2)
  for (const answer of answersMentioningAKey) {
    expect(answer).toContain('https://pro.microlink.io')
  }
})
