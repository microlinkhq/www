import React from 'react'
import { expect, test } from 'vitest'

import { EXAMPLES } from '../../../../../src/components/pages/editor/examples'
import { exampleFromSearch } from '../../../../../src/components/pages/editor/use-share'
import { FunctionExamplesGrid } from '../../../../../src/components/pages/function/examples-grid'
import { renderMarkup } from '../../../../utils/render-markup'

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

test('the sitemap template reads the URLs with xml-urls', () => {
  const { files } = exampleFromSearch('?template=sitemap')
  expect(files['main.mjs']).toContain("require('xml-urls')")
})
