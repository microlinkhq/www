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
  const markup = renderMarkup(
    <HeroIntro heroLayout={{ secondaryWidth: '100%' }} />,
    { url: '/markdown' }
  )
  expect(headingsOf(markup)).toEqual([
    { level: 1, text: 'URL to markdown API for AI agents' }
  ])
  expect(markup).toContain('far fewer tokens than raw HTML')
})
