import React from 'react'
import { expect, test } from 'vitest'

import toPlainText from '../../../../../src/components/patterns/Faq/to-plain-text'
import { textOfMarkup } from '../../../../utils/faq-text'
import { renderMarkup } from '../../../../utils/render-markup'

const modules = import.meta.glob([
  '../../../../../src/components/pages/*/{faq,faq-items,shared,product-shared,product-information}.js',
  '../../../../../src/components/pages/pdf/long-document-faq.js',
  '../../../../../src/components/pages/home/faqs.js',
  '../../../../../src/components/pages/user-agents/UserAgentsFaq.js',
  '../../../../../src/components/patterns/ProductStory/*faq*.js'
])

const ANSWERS_WITH_A_CODE_EDITOR = ['How do I use the list in my code?']

const isFaqItem = item => Boolean(item?.question && item?.answer)

const itemsOf = ([name, value]) =>
  name === 'getFaqQuestions' ? value() : [value].flat()

const answersOf = module =>
  Object.entries(module).flatMap(itemsOf).filter(isFaqItem)

const loadItems = async () => {
  const loaded = await Promise.all(Object.values(modules).map(load => load()))
  return loaded.flatMap(answersOf)
}

test('no FAQ item types its answer a second time as text', async () => {
  const typedTwice = (await loadItems()).filter(({ text }) => text)
  expect(typedTwice.map(({ question }) => question)).toEqual([])
}, 60000)

test('the plain text of every FAQ answer keeps all the words on the page', async () => {
  const items = await loadItems()
  expect(items.length).toBeGreaterThan(200)
  const prose = items.filter(
    ({ question }) => !ANSWERS_WITH_A_CODE_EDITOR.includes(question)
  )
  for (const { question, answer } of prose) {
    expect(toPlainText(answer), question).toBe(
      textOfMarkup(renderMarkup(<div>{answer}</div>))
    )
  }
}, 60000)
