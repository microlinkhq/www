import React from 'react'
import { expect, test, vi } from 'vitest'

import { Clients } from '../../../../../src/components/patterns/Clients'
import { ClientsRow } from '../../../../../src/components/patterns/Clients/ClientsRow'
import { breakpoints, space } from '../../../../../src/theme'
import { renderMarkup } from '../../../../utils/render-markup'
import { renderStyles } from '../../../../utils/render-styles'

vi.mock('../../../../../data/analytics.json', () => ({
  default: [
    {
      reqs_pretty: '1M',
      cached_reqs_percentage: '50%',
      bytes_pretty: '2 TB'
    }
  ]
}))

const CUSTOMERS = [
  ['Community', 'https://community.com', 'community.com.png'],
  ['Impact', 'https://impact.com', 'impact.com.png'],
  ['Padlet', 'https://padlet.com', 'padlet.com.png'],
  ['Sked Social', 'https://skedsocial.com', 'skedsocial.com.png']
]

const customersOf = html =>
  [
    ...html.matchAll(
      /<a[^>]*href="([^"]+)"[^>]*aria-label="Visit ([^"]+)"[^>]*>.*?<img src="\/images\/clients\/([^"]+)"/g
    )
  ].map(([, url, name, image]) => [name, url, image])

test('the product pages show the current customers', () => {
  expect(customersOf(renderMarkup(<Clients />))).toEqual(CUSTOMERS)
})

test('the row keeps a side gutter while it spans the whole screen', () => {
  const { html, css } = renderStyles(<ClientsRow />)
  const [, rowClass] = html.match(/^<div class="(?:[^"]* )?([^" ]+)"/)
  const [, tabletRules] = css.match(
    new RegExp(`min-width: ${breakpoints[1]}\\)\\{\\.${rowClass}\\{([^}]*)\\}`)
  )
  expect(tabletRules).toContain(`padding-left:${space[4]};`)
  expect(tabletRules).toContain(`padding-right:${space[4]};`)
})
