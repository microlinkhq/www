import React from 'react'
import { expect, test, vi } from 'vitest'

import { Clients } from '../../../../../src/components/patterns/Clients'
import { renderMarkup } from '../../../../utils/render-markup'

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
