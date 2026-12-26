import React from 'react'
import { expect, test } from 'vitest'

import toPlainText from '../../../../../src/components/patterns/Faq/to-plain-text'
import { textOfMarkup } from '../../../../utils/faq-text'
import { renderMarkup } from '../../../../utils/render-markup'

const modules = import.meta.glob([
  '../../../../../src/components/pages/*/{faq,faq-items,shared,product-shared,product-information}.js',
  '../../../../../src/components/pages/pdf/long-document-faq.js',
  '../../../../../src/components/patterns/ProductStory/*faq*.js'
])

const isFaqItem = item => Boolean(item?.question && item?.answer)

const answersOf = module => Object.values(module).flat().filter(isFaqItem)

test('the plain text of every FAQ answer keeps all the words on the page', async () => {
  const loaded = await Promise.all(Object.values(modules).map(load => load()))
  const items = loaded.flatMap(answersOf)
  expect(items.length).toBeGreaterThan(200)
  for (const { question, answer } of items) {
    expect(toPlainText(answer), question).toBe(
      textOfMarkup(renderMarkup(<div>{answer}</div>))
    )
  }
}, 60000)
