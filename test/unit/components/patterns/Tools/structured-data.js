import React from 'react'
import { expect, test } from 'vitest'

import { toolStructuredData } from '../../../../../src/components/patterns/Tools/structured-data'

const URL = 'https://microlink.io/tools/example'

test('describes a tool, its steps and its questions', () => {
  const [application, howTo, faq] = toolStructuredData({
    name: 'Example',
    url: URL,
    description: 'Does one thing.',
    category: 'DeveloperApplication',
    keywords: 'example, tool',
    howTo: {
      name: 'How to use it',
      steps: [
        { name: 'Paste', text: 'Paste a URL.' },
        { name: 'Read', text: 'Read the result.' }
      ]
    },
    faqItems: [{ question: 'Is it free?', answer: <div>Yes.</div> }]
  })

  expect(application).toMatchObject({
    '@type': 'SoftwareApplication',
    '@id': URL,
    applicationCategory: 'DeveloperApplication',
    offers: { price: '0', priceCurrency: 'EUR' }
  })
  expect(howTo['@id']).toBe(`${URL}#how-it-works`)
  expect(howTo.step.map(({ position, name }) => [position, name])).toEqual([
    [1, 'Paste'],
    [2, 'Read']
  ])
  expect(faq.mainEntity).toEqual([
    {
      '@type': 'Question',
      name: 'Is it free?',
      acceptedAnswer: { '@type': 'Answer', text: 'Yes.' }
    }
  ])
})
