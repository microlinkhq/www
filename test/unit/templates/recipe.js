import React from 'react'
import { expect, test, vi } from 'vitest'

import { renderMarkup } from '../../utils/render-markup'
import RecipeTemplate, { Head } from '../../../src/templates/recipe'

vi.mock('components/elements/Meta/Meta', () => ({ default: () => null }))
vi.mock('components/patterns/Layout', () => ({
  default: ({ children }) => children
}))
vi.mock('components/elements/CodeEditor/CodeEditor', () => ({
  default: () => null
}))
vi.mock('components/pages/recipes', () => ({ Logo: () => null }))

const META_DESCRIPTION = 'Text for search results only.'

const provider = {
  key: 'amazon',
  slug: 'amazon',
  name: 'Amazon',
  domain: 'amazon.com',
  isProvider: true,
  description: 'Interact with amazon.com',
  metaDescription: META_DESCRIPTION
}

const feature = {
  key: 'pdf',
  slug: 'pdf',
  name: 'PDF',
  domain: 'microlink.io',
  isProvider: false,
  description: 'Generate a PDF over the target URL',
  metaDescription: META_DESCRIPTION
}

const visibleText = pageContext =>
  renderMarkup(<RecipeTemplate pageContext={pageContext} />)
    .replace(/<style[\s\S]*?<\/style>/g, '')
    .replace(/<[^>]+>/g, '')

test('the search description does not use the visible text', () => {
  expect(Head({ pageContext: provider }).props).toEqual({
    title: 'Microlink Recipe: Amazon',
    description: META_DESCRIPTION
  })
})

test.each([
  [provider, 'Interact withamazon.com'],
  [feature, 'Generate a PDF over the target URL']
])('the page still shows its own description', (recipe, visible) => {
  const text = visibleText(recipe)
  expect(text).toContain(visible)
  expect(text).not.toContain(META_DESCRIPTION)
})
