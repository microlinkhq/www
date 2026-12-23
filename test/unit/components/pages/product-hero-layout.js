import React, { createElement } from 'react'
import { describe, expect, test, vi } from 'vitest'

import { Hero as MarkdownHero } from '../../../../src/components/pages/markdown/hero'
import { HeroIntro as MarkdownIntro } from '../../../../src/components/pages/markdown/hero/intro'
import { Hero as MetadataHero } from '../../../../src/components/pages/metadata/hero'
import { HeroIntro as MetadataIntro } from '../../../../src/components/pages/metadata/hero/intro'
import { Hero as PdfHero } from '../../../../src/components/pages/pdf/hero'
import { HeroIntro as PdfIntro } from '../../../../src/components/pages/pdf/hero/intro'
import PdfDemo from '../../../../src/components/pages/pdf/lang/pdf-demo'
import { Hero as ScreenshotHero } from '../../../../src/components/pages/screenshot/hero'
import { HeroIntro as ScreenshotIntro } from '../../../../src/components/pages/screenshot/hero/intro'
import ScreenshotDemo from '../../../../src/components/pages/screenshot/lang/screenshot-demo'
import { headingsOf } from '../../../utils/headings'
import { renderMarkup } from '../../../utils/render-markup'

vi.mock('components/elements/Box', async () => {
  const { styleOf } = await import('../../../utils/style-of')
  return {
    default: ({ css, children }) => (
      <div data-box={styleOf(css)}>{children}</div>
    )
  }
})
vi.mock('components/elements/Flex', async () => {
  const { styleOf } = await import('../../../utils/style-of')
  return {
    default: ({ as = 'div', css, children }) =>
      createElement(as, { 'data-flex': styleOf(css) }, children)
  }
})
vi.mock('components/patterns/Caption/Caption', async importOriginal => {
  const { compileCssProp } = await import('../../../utils/compile-css-prop')
  return compileCssProp(await importOriginal())
})
vi.mock('components/patterns/SignupLink', () => ({
  SignupLink: () => <i data-signup />
}))

const stylesOf = (markup, attribute) =>
  Array.from(
    markup.matchAll(new RegExp(`${attribute}="([^"]*)"`, 'g')),
    ([, style]) => JSON.parse(style.replaceAll('&quot;', '"'))
  )

const demoBoxOf = Demo =>
  stylesOf(renderMarkup(<Demo />), 'data-box').find(
    ({ position, width }) => position === 'relative' && width
  )

describe('product hero layout', () => {
  test.each([
    ['markdown hero', MarkdownHero],
    ['screenshot hero', ScreenshotHero],
    ['screenshot demo', ScreenshotDemo]
  ])('the %s shrinks to the width of its browser', (_, Demo) => {
    expect(demoBoxOf(Demo).display).toBe('inline-flex')
    expect(demoBoxOf(Demo).minWidth).toBeUndefined()
  })

  test.each([
    ['metadata hero', MetadataHero],
    ['pdf hero', PdfHero],
    ['pdf demo', PdfDemo]
  ])('a long URL cannot widen the %s', (_, Demo) => {
    expect(demoBoxOf(Demo).display).toBe('flex')
    expect(demoBoxOf(Demo).minWidth).toBeDefined()
  })

  test.each([
    ['screenshot', ScreenshotIntro, [1, 2]],
    ['metadata', MetadataIntro, [1, 2]],
    ['pdf', PdfIntro, [1, 2]],
    ['markdown', MarkdownIntro, [1]]
  ])('the %s intro keeps its heading outline', (_, Intro, levels) => {
    const headings = headingsOf(renderMarkup(<Intro />))
    expect(headings.map(({ level }) => level)).toEqual(levels)
  })

  test.each([
    ['screenshot', ScreenshotIntro, false],
    ['metadata', MetadataIntro, true],
    ['pdf', PdfIntro, false],
    ['markdown', MarkdownIntro, false]
  ])('the %s intro lays out its actions', (_, Intro, stacks) => {
    const [, actions] = renderMarkup(<Intro />).match(
      /data-flex="([^"]*)"><i data-signup/
    )
    expect(actions.includes('flexDirection')).toBe(stacks)
  })
})
