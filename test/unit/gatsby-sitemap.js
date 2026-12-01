import { expect, test } from 'vitest'

import config from '../../gatsby-config.js'

const sitemap = config.plugins.find(
  plugin => plugin.resolve === 'gatsby-plugin-sitemap'
)

const serialize = sitemap.options.serialize

test('a sitemap url without lastmod fails the build', () => {
  expect(() => serialize({ path: '/pricing', lastmod: null })).toThrow(
    "not lastmod found for '/pricing'"
  )
})

test('a sitemap url keeps the lastmod it was given', () => {
  const lastmod = '2026-12-01T00:00:00.000Z'
  expect(serialize({ path: '/pricing', lastmod })).toEqual({
    url: '/pricing',
    lastmod
  })
})
