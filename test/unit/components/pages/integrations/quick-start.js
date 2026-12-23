import React from 'react'
import { describe, expect, test, vi } from 'vitest'

import N8nHero from '../../../../../src/components/pages/n8n/hero'
import Workflow from '../../../../../src/components/pages/n8n/workflow'
import SdkHero from '../../../../../src/components/pages/sdk/hero'
import {
  HeroFeatures,
  HeroQuickStart
} from '../../../../../src/components/pages/cli/hero-aside'
import { headingsOf } from '../../../../utils/headings'
import { renderMarkup, textOf } from '../../../../utils/render-markup'

vi.mock('helpers/gtag', () => ({ trackEvent: vi.fn() }))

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
    ['CLI', HeroFeatures]
  ])('%s features are h2 rows', (_, Component, first) => {
    const titles = titlesAt(renderMarkup(<Component />), 2)
    expect(titles).toHaveLength(4)
    if (first) expect(titles[0]).toBe(first)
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
