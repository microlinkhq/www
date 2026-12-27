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

const getters = import.meta.glob(
  [
    '../../../../../src/components/pages/home/faqs.js',
    '../../../../../src/components/pages/{markdown,pdf,screenshot}/product-information.js',
    '../../../../../src/components/pages/user-agents/UserAgentsFaq.js'
  ],
  { import: 'getFaqQuestions' }
)

const sources = import.meta.glob('../../../../../src/**/*', {
  query: '?raw',
  import: 'default',
  eager: true
})

const EXPORTS_A_GETTER = /\bexport\b[^=(]*\bgetFaqQuestions\b/

const ANSWERS_WITH_A_CODE_EDITOR = ['How do I use the list in my code?']

const isFaqItem = item => Boolean(item?.question && item?.answer)

const answersOf = module => Object.values(module).flat().filter(isFaqItem)

const loadItems = async () => {
  const loaded = await Promise.all(Object.values(modules).map(load => load()))
  const built = await Promise.all(
    Object.values(getters).map(async load => (await load())())
  )
  return [...built.flat(), ...loaded.flatMap(answersOf)]
}

test.each([
  ['export const getFaqQuestions = () => []', true],
  ['export function getFaqQuestions () {}', true],
  ['export {\n  FAQ_ITEMS,\n  getFaqQuestions\n}', true],
  ['export const Head = () => getFaqQuestions()', false],
  ['export default function Page () { getFaqQuestions() }', false]
])('%j exports a FAQ getter: %s', (source, exportsIt) => {
  expect(EXPORTS_A_GETTER.test(source)).toBe(exportsIt)
})

test('every FAQ built by a function is read by these checks', () => {
  const exporting = Object.keys(sources).filter(path =>
    EXPORTS_A_GETTER.test(sources[path])
  )
  expect(exporting.sort()).toEqual(Object.keys(getters).sort())
})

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
