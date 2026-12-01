import { describe, expect, test } from 'vitest'

import { toEditorExamples } from '../../../../../src/components/patterns/LangLandingPage/to-editor-examples'

const EXAMPLES = [
  { label: 'Express', code: { language: 'js', source: 'app.get()' } },
  { label: 'Next.js', code: { language: 'ts', source: 'export GET' } }
]

describe('toEditorExamples', () => {
  test('keeps the tab order and the source of each example', () => {
    expect(Object.entries(toEditorExamples(EXAMPLES).languages)).toEqual([
      ['Express', 'app.get()'],
      ['Next.js', 'export GET']
    ])
  })

  test('highlights each tab with the language of its code', () => {
    expect(toEditorExamples(EXAMPLES).aliases).toEqual({
      Express: 'js',
      'Next.js': 'ts'
    })
  })

  test('highlights each tab by its label when asked to', () => {
    expect(
      toEditorExamples(EXAMPLES, { highlightByLabel: true }).aliases
    ).toEqual({ Express: 'Express', 'Next.js': 'Next.js' })
  })
})
