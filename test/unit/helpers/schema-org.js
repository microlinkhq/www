import { expect, test } from 'vitest'

import { ORGANIZATION, WEBSITE } from '../../../src/helpers/schema-org'

test('names the company search engines attribute the pages to', () => {
  expect(ORGANIZATION).toEqual({
    '@type': 'Organization',
    '@id': 'https://microlink.io/about',
    name: 'Microlink',
    url: 'https://microlink.io'
  })
  expect(WEBSITE).toEqual({
    '@type': 'WebSite',
    '@id': 'https://microlink.io',
    url: 'https://microlink.io',
    name: 'Microlink'
  })
})
