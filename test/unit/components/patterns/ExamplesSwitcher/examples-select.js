import React from 'react'
import { expect, test, vi } from 'vitest'

import ExamplesSelect from '../../../../../src/components/patterns/ExamplesSwitcher/examples-select'
import { renderStyles, styleOf } from '../../../../utils/render-styles'

vi.mock('components/elements/Box', async importOriginal => {
  const { compileCssProp } = await import('../../../../utils/compile-css-prop')
  return compileCssProp(await importOriginal())
})

const PANELS = [{ id: 'one', title: 'One', description: 'First' }]

const selectStyles = withDescription => {
  const { html, css } = renderStyles(
    <ExamplesSelect
      label='Pick'
      panels={PANELS}
      activeIndex={0}
      withDescription={withDescription}
    />
  )
  const [card, field] = html.match(/<div[^>]*>/g)
  return {
    described: html.includes('aria-live="polite"'),
    textAlign: styleOf(card, css, 'text-align'),
    fieldSpacing: styleOf(field, css, 'margin-bottom')
  }
}

test('a described select aligns its card left and spaces the description', () => {
  expect(selectStyles(true)).toEqual({
    described: true,
    textAlign: 'left',
    fieldSpacing: '4px'
  })
})

test('a bare select keeps the alignment and spacing of its parent', () => {
  expect(selectStyles(false)).toEqual({
    described: false,
    textAlign: undefined,
    fieldSpacing: undefined
  })
})
