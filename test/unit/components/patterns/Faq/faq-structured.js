import React from 'react'
import { expect, test } from 'vitest'

import faqStructured from '../../../../../src/components/patterns/Faq/faq-structured'

const entry = (name, text) => ({
  '@type': 'Question',
  name,
  acceptedAnswer: { '@type': 'Answer', text }
})

test('turns the visible questions into FAQPage entries in order', () => {
  expect(
    faqStructured([
      { question: 'Is it free?', answer: <div>Yes.</div> },
      { question: 'Does it autoplay?', text: 'Muted.' }
    ])
  ).toEqual({
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: [
      entry('Is it free?', 'Yes.'),
      entry('Does it autoplay?', 'Muted.')
    ]
  })
})

test('publishes no invisible line break helpers', () => {
  const [published] = faqStructured([
    {
      question: 'Which e\u2011mail\u00a0key?',
      answer: <div>Add ?&#8288;url= and x&#8209;api&#8209;key.</div>
    }
  ]).mainEntity

  expect(published).toEqual(
    entry('Which e-mail key?', 'Add ?url= and x-api-key.')
  )
})
