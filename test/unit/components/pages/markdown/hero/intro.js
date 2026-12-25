import React from 'react'
import { expect, test, vi } from 'vitest'

import { HeroIntro } from '../../../../../../src/components/pages/markdown/hero/intro'
import { headingsOf } from '../../../../../utils/headings'
import { renderMarkup } from '../../../../../utils/render-markup'

vi.mock('components/patterns/Caption/Caption', async importOriginal => {
  const { compileCssProp } = await import(
    '../../../../../utils/compile-css-prop'
  )
  return compileCssProp(await importOriginal())
})

test('the title is the only heading of the markdown hero intro', () => {
  const markup = renderMarkup(<HeroIntro />, { url: '/markdown' })
  expect(headingsOf(markup)).toEqual([
    { level: 1, text: 'URL to Markdown API' }
  ])
  expect(markup).toContain('80% fewer tokens than raw HTML')
  expect(markup).toContain('Every request costs the same.')
})
