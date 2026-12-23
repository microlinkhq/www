import React from 'react'
import { expect, test, vi } from 'vitest'

import { EXAMPLES } from '../../../../../src/components/pages/editor/examples'
import { exampleFromSearch } from '../../../../../src/components/pages/editor/use-share'
import { FunctionExamplesGrid } from '../../../../../src/components/pages/function/examples-grid'
import SitemapTool from '../../../../../src/pages/tools/sitemap'
import { renderMarkup } from '../../../../utils/render-markup'

vi.mock('components/patterns/Layout', () => ({
  default: ({ children }) => children
}))
vi.mock('components/pages/sitemap/hero', () => ({ Hero: () => null }))

const EDITOR_LINK = /href="\/editor(\?template=[^"]*)"/g

const templatesLinkedFrom = markup =>
  [...markup.matchAll(EDITOR_LINK)].map(
    ([, search]) => exampleFromSearch(search)?.id
  )

test('the function page links a card to every editor template', () => {
  const markup = renderMarkup(<FunctionExamplesGrid />, { url: '/function' })
  expect(templatesLinkedFrom(markup)).toEqual(EXAMPLES.map(({ id }) => id))
  for (const { label } of EXAMPLES) expect(markup).toContain(label)
})

test('the sitemap FAQ opens the sitemap template from its card and its text', () => {
  const markup = renderMarkup(<SitemapTool />, { url: '/tools/sitemap' })
  expect(templatesLinkedFrom(markup)).toEqual(['sitemap', 'sitemap'])
  expect(markup).toContain('List sitemap URLs')
})

test('the sitemap template reads the URLs with xml-urls', () => {
  const { files } = exampleFromSearch('?template=sitemap')
  expect(files['main.mjs']).toContain("require('xml-urls')")
})
