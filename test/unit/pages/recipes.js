import React from 'react'
import features from '@microlink/recipes/by-feature'
import providers from '@microlink/recipes/by-provider'
import { getDomain } from 'tldts'
import { expect, test, vi } from 'vitest'

import { renderMarkup } from '../../utils/render-markup'
import RecipesPage from '../../../src/pages/recipes'

vi.mock('components/elements/Meta/Meta', () => ({ default: () => null }))
vi.mock('components/patterns/Layout', () => ({
  default: ({ children }) => children
}))
vi.mock('components/pages/recipes', () => ({ Logo: () => null }))

const decode = text =>
  text
    .replace(/&#x27;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&amp;/g, '&')

test('the list shows the same descriptions', () => {
  const html = renderMarkup(<RecipesPage />)
  const cards = [...html.matchAll(/href="\/recipes\/[\s\S]*?<\/a>/g)].map(
    ([card]) =>
      card
        .split(/<[^>]+>/)
        .map(text => decode(text).trim())
        .filter(text => text && !text.startsWith('href='))
        .slice(0, 2)
  )

  expect(cards).toEqual([
    ...Object.values(features).map(({ meta }) => [meta.name, meta.description]),
    ...Object.values(providers).map(({ meta }) => [
      meta.name,
      `Interact with ${getDomain(meta.examples[0])}`
    ])
  ])
})
