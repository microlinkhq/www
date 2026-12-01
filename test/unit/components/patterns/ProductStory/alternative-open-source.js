import { describe, expect, test } from 'vitest'

import toParagraphs from '../../../../../src/components/patterns/Faq/to-paragraphs'
import toPlainText from '../../../../../src/components/patterns/Faq/to-plain-text'
import { openSourceFaqItem } from '../../../../../src/components/patterns/ProductStory/alternative-open-source'
import { faqPageStructured } from '../../../../../src/components/patterns/ProductStory/structured'

const CLOSED_SOURCE = 'Acme is closed-source.'
const normalize = text => text.replace(/\u00a0/g, ' ').replace(/\u2011/g, '-')

describe('open source FAQ item', () => {
  test('splits the answer into the two paragraphs the FAQ renders', () => {
    const { answer } = openSourceFaqItem({ closedSource: CLOSED_SOURCE })
    expect(toParagraphs(answer)).toHaveLength(2)
  })

  test.each([
    [{}, 'MIT-licensed on GitHub', 'Microlink Query Language'],
    [
      {
        license: 'MIT\u2011licensed on GitHub',
        mqlDescription: 'query language'
      },
      'MIT-licensed on GitHub',
      'query language'
    ]
  ])(
    'answers the same in the page and in structured data',
    (options, license, mql) => {
      const item = openSourceFaqItem({
        ...options,
        closedSource: CLOSED_SOURCE
      })
      const expected = `The core engine components are ${license}: Metascraper (metadata extraction), MQL (${mql}), and Browserless (headless browser). Read the code, fork it, or run it yourself. ${CLOSED_SOURCE}`

      expect(normalize(toPlainText(item.answer))).toBe(expected)
      expect(faqPageStructured([item]).mainEntity[0].acceptedAnswer.text).toBe(
        expected
      )
    }
  )
})
