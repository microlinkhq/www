import React from 'react'
import { describe, expect, test, vi } from 'vitest'

import N8nHero from '../../../../../src/components/pages/n8n/hero'
import Workflow from '../../../../../src/components/pages/n8n/workflow'
import SdkHero from '../../../../../src/components/pages/sdk/hero'
import {
  HeroFeatures,
  HeroQuickStart
} from '../../../../../src/components/pages/cli/hero-aside'
import { QuickStart } from '../../../../../src/components/pages/integrations/quick-start'
import { colors } from '../../../../../src/theme'
import { headingsOf } from '../../../../utils/headings'
import { renderMarkup, textOf } from '../../../../utils/render-markup'
import { renderStyles, styleOf } from '../../../../utils/render-styles'

vi.mock('helpers/gtag', () => ({ trackEvent: vi.fn() }))

vi.mock('components/elements/Box', async importOriginal => {
  const { compileCssProp } = await import('../../../../utils/compile-css-prop')
  return compileCssProp(await importOriginal())
})

const installBoxStyles = props => {
  const rendered = renderStyles(
    <QuickStart label='Install' ariaLabel='Install it' {...props}>
      npm install
    </QuickStart>
  )
  const [box] = rendered.html.match(/<div id="install"[^>]*>/)
  const [editor] = rendered.html.match(/<div[^>]*aria-label="Install it"[^>]*>/)
  const [label] = rendered.html.match(/<\w+[^>]*>(?=Install<)/)
  return {
    maxWidth: styleOf(box, rendered.css, 'max-width'),
    paddingTop: styleOf(box, rendered.css, 'padding-top'),
    paddingBottom: styleOf(box, rendered.css, 'padding-bottom'),
    textAlign: styleOf(editor, rendered.css, 'text-align'),
    labelColor: styleOf(label, rendered.css, 'color')
  }
}

const titlesAt = (html, level) =>
  headingsOf(html)
    .filter(heading => heading.level === level)
    .map(({ text }) => textOf(text).trim())

const featureListOf = html =>
  [...html.matchAll(/<li\b.*?<\/li>/g)].map(([item]) => textOf(item).trim())

describe('integration feature rows', () => {
  test('n8n hero features are a list without headings', () => {
    const html = renderMarkup(<N8nHero />)
    expect(featureListOf(html)).toHaveLength(4)
    expect(featureListOf(html)[0]).toMatch(/^Nine operations Extract/)
    expect(titlesAt(html, 2)).not.toContain('Nine operations')
  })

  test('n8n install steps are numbered h3 rows', () => {
    const html = renderMarkup(<Workflow />)
    expect(featureListOf(html)[0]).toMatch(/^1 /)
    expect(titlesAt(html, 3).length).toBeGreaterThanOrEqual(3)
  })

  test.each([
    ['SDK', SdkHero, 'One import'],
    ['CLI', HeroFeatures, 'Every product']
  ])('%s features are h2 rows', (_, Component, first) => {
    const titles = titlesAt(renderMarkup(<Component />), 2)
    expect(titles).toHaveLength(4)
    expect(titles[0]).toBe(first)
  })
})

test.each([
  [
    'n8n',
    N8nHero,
    'Settings › Community Nodes › Install',
    'Install the Microlink node in n8n'
  ],
  ['SDK', SdkHero, 'Quick start', 'Install the Microlink SDK'],
  ['CLI', HeroQuickStart, 'Quick start', 'Install Microlink CLI']
])('%s install box is labelled', (_, Component, label, ariaLabel) => {
  const html = renderMarkup(<Component />)
  expect(html).toContain('id="install"')
  expect(textOf(html)).toContain(label)
  expect(html).toContain(`aria-label="${ariaLabel}"`)
})

test('a standalone install box is a narrow, spaced, left aligned column', () => {
  expect(installBoxStyles({ standalone: true })).toEqual({
    maxWidth: '480px',
    paddingTop: '32px',
    paddingBottom: '16px',
    textAlign: 'left',
    labelColor: colors.black50
  })
})

test('an inline install box takes the width and spacing of its column', () => {
  expect(installBoxStyles({ labelColor: 'black80' })).toEqual({
    maxWidth: undefined,
    paddingTop: undefined,
    paddingBottom: undefined,
    textAlign: undefined,
    labelColor: colors.black80
  })
})
