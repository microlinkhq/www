import React from 'react'
import { describe, expect, test } from 'vitest'

import { renderMarkup } from '../../../../../utils/render-markup'
import { ParamsList } from '../../../../../../src/components/patterns/UseCaseStory/landing/params-list'

const PARAMS = [
  {
    name: 'palette',
    href: '/docs/api/parameters/palette',
    note: 'Adds the dominant colors.'
  },
  {
    name: 'ttl',
    href: '/docs/api/parameters/ttl',
    note: 'Responses are cached for 24 hours.'
  }
]

describe('ParamsList', () => {
  test('renders one table row per parameter with its docs link and note', () => {
    const html = renderMarkup(<ParamsList params={PARAMS} />)
    expect(html).toContain('<table')
    expect(html.match(/<th[^>]*scope="col"/g)).toHaveLength(2)
    expect(html.match(/<th[^>]*scope="row"/g)).toHaveLength(PARAMS.length)
    for (const { name, href, note } of PARAMS) {
      expect(html).toMatch(new RegExp(`href="${href}"[^>]*>${name}</a>`))
      expect(html).toContain(`data-label="Description">${note}</td>`)
    }
  })
})
