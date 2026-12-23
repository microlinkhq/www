import React, { createElement } from 'react'
import { expect, test, vi } from 'vitest'

import { Hero as MarkdownHero } from '../../../../src/components/pages/markdown/hero'
import { Hero as MetadataHero } from '../../../../src/components/pages/metadata/hero'
import { Hero as PdfHero } from '../../../../src/components/pages/pdf/hero'
import { Hero as ScreenshotHero } from '../../../../src/components/pages/screenshot/hero'
import { STORY_LAYOUT } from '../../../../src/components/patterns/ProductStory/shared'
import theme from '../../../../src/theme'
import { renderMarkup } from '../../../utils/render-markup'

vi.mock('components/elements/Flex', () => ({
  default: ({ as = 'div', id, css, children }) => {
    const styles = JSON.stringify(css?.({ theme }) ?? {})
    globalThis.__flexStyles.push(styles)
    return createElement(as, { id }, children)
  }
}))

const demoColumnOf = Hero => {
  vi.stubGlobal('__flexStyles', [])
  renderMarkup(<Hero />)
  return globalThis.__flexStyles.find(styles =>
    styles.includes(`"width":"${STORY_LAYOUT.mainWidth}"`)
  )
}

test('a long URL cannot widen the demo of the markdown hero', () => {
  expect(demoColumnOf(MarkdownHero)).toContain('"minWidth":"0"')
})

test.each([
  ['metadata', MetadataHero],
  ['pdf', PdfHero]
])('the %s demo can shrink below its content', (_, Hero) => {
  expect(demoColumnOf(Hero)).toContain('"minWidth":"1em"')
})

test('the screenshot demo keeps the default minimum width', () => {
  const column = demoColumnOf(ScreenshotHero)
  expect(column).toBeDefined()
  expect(column).not.toContain('minWidth')
})
