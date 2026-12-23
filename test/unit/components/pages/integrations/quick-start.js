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

const installBoxStyles = (element, labelText) => {
  const rendered = renderStyles(element)
  const [box] = rendered.html.match(/<div id="install"[^>]*>/)
  const [editor] = rendered.html.match(/<div[^>]*aria-label="Install[^>]*>/)
  const [label] = rendered.html.match(
    new RegExp(`<\\w+[^>]*>(?=${labelText}<)`)
  )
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

const STANDALONE_BOX = {
  maxWidth: '480px',
  paddingTop: '32px',
  paddingBottom: '16px',
  textAlign: 'left',
  labelColor: colors.black50
}

const INLINE_BOX = {
  maxWidth: undefined,
  paddingTop: undefined,
  paddingBottom: undefined,
  textAlign: undefined,
  labelColor: colors.black80
}

test.each([
  ['n8n', <N8nHero key='n8n' />, 'Settings › Community Nodes › Install', true],
  ['SDK', <SdkHero key='sdk' />, 'Quick start', true],
  ['CLI', <HeroQuickStart key='cli' />, 'Quick start', false]
])('%s install box is spaced for its layout', (_, element, label, alone) => {
  expect(installBoxStyles(element, label)).toEqual(
    alone ? STANDALONE_BOX : INLINE_BOX
  )
})

test('an install box is inline unless it stands alone', () => {
  const box = (
    <QuickStart label='Install' labelColor='black80' ariaLabel='Install it'>
      npm install
    </QuickStart>
  )
  expect(installBoxStyles(box, 'Install')).toEqual(INLINE_BOX)
})
