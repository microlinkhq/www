import { expect, test } from 'vitest'

import { faqGetters } from '../utils/faq-getters'

const sources = import.meta.glob('/src/**/*', {
  query: '?raw',
  import: 'default',
  eager: true
})

const EXPORTS_A_GETTER = /\bexport\b[^=(]*\bgetFaqQuestions\b/

test.each([
  ['export const getFaqQuestions = () => []', true],
  ['export function getFaqQuestions () {}', true],
  ['export {\n  FAQ_ITEMS,\n  getFaqQuestions\n}', true],
  ['export const questions = getFaqQuestions', false],
  ['export default function Page () { getFaqQuestions() }', false]
])('%j exports a FAQ getter: %s', (source, exportsIt) => {
  expect(EXPORTS_A_GETTER.test(source)).toBe(exportsIt)
})

test('every FAQ built by a function has its answers checked', () => {
  const exporting = Object.keys(sources).filter(path =>
    EXPORTS_A_GETTER.test(sources[path])
  )
  expect(exporting.sort()).toEqual(Object.keys(faqGetters).sort())
})
