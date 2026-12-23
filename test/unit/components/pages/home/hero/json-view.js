import React from 'react'
import { expect, test } from 'vitest'

import { JsonView } from '../../../../../../src/components/pages/home/hero/json-view?css-prop'
import { colors } from '../../../../../../src/theme'
import { styledTree } from '../../../../../utils/styled-tree'

const DATA = { title: 'Microlink', isPro: true, size: 42, logo: null }

test('the JSON result is valid JSON in the syntax colors of the docs', () => {
  const view = styledTree(<JsonView src={DATA} comment='GET /' />)
  const [comment, ...json] = view.html
    .replace(/<\/span>/, '</span>\n')
    .replace(/<[^>]+>/g, '')
    .replaceAll('&quot;', '"')
    .split('\n')
  expect(comment).toBe('// GET /')
  expect(JSON.parse(json.join('\n'))).toEqual(DATA)

  const colorOf = token =>
    view
      .styleOf(
        view.find(
          node => node.nodeName === 'SPAN' && node.textContent === token
        )
      )
      .match(/(?:^|;)color:([^;]+)/)[1]
  expect(colorOf('"title"')).toBe(colors.link)
  expect(colorOf('"Microlink"')).toBe(colors.gray9)
  for (const token of ['true', '42', 'null']) {
    expect(colorOf(token)).toBe(colors.secondary)
  }
})
