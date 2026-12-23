import React from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { ServerLocation } from '@gatsbyjs/reach-router'
import { ServerStyleSheet, ThemeProvider } from 'styled-components'
import { describe, expect, test, vi } from 'vitest'

import themeSpec from '../../../src/theme'
import { LISTINGS } from '../../../src/components/pages/featured/listings'
import { hostnameOf } from '../../../src/helpers/extract-domain'

import FeaturedPage, { Head } from '../../../src/pages/featured'

vi.mock('components/patterns/Layout', () => ({
  default: ({ children }) => children
}))

const SUGGEST_LISTING_URL =
  'mailto:hello@microlink.io?subject=Microlink%20listing'

const render = () => {
  const sheet = new ServerStyleSheet()
  try {
    const html = renderToStaticMarkup(
      sheet.collectStyles(
        <ServerLocation url='/featured'>
          <ThemeProvider theme={themeSpec}>
            <FeaturedPage />
          </ThemeProvider>
        </ServerLocation>
      )
    )
    return { html, css: sheet.getStyleTags() }
  } finally {
    sheet.seal()
  }
}

describe('/featured', () => {
  test('lists every external page, its logo and its hostname', () => {
    const { html } = render()
    const images = html.match(/<img\b[^>]*>/g)

    expect(images).toHaveLength(LISTINGS.length)
    for (const listing of LISTINGS) {
      expect(html).toContain(`href="${listing.url}"`)
      expect(html).toContain(`src="${listing.logo}"`)
      expect(html).toContain(`>${hostnameOf(listing.url)}<`)
      expect(html).toContain(listing.name)
      expect(html).toContain(listing.description)
    }
    for (const image of images) {
      expect(image).toContain('alt=""')
      expect(image).toContain('loading="lazy"')
      expect(image).toContain('decoding="async"')
    }
  })

  test('draws one arrow on a card and keeps the hover motion behind reduced motion', () => {
    const { html, css } = render()
    const cards = [...html.matchAll(/<li\b[\s\S]*?<\/li>/g)].map(
      match => match[0]
    )

    expect(cards).toHaveLength(LISTINGS.length)
    for (const card of cards) expect(card.match(/<svg\b/g)).toHaveLength(1)
    expect(css).toContain('@media (prefers-reduced-motion: no-preference)')
    expect(css).toContain('@media (hover: hover) and (pointer: fine)')
  })

  test('offers the listing mailbox', () => {
    const { html } = render()
    expect(html).toContain(`href="${SUGGEST_LISTING_URL}"`)
  })

  test('publishes an item list of every listing', () => {
    const { schemaType, structured, title } = Head().props

    expect(title).toBe('Featured on')
    expect(schemaType).toBe('CollectionPage')
    expect(structured).toEqual({
      '@context': 'https://schema.org',
      '@type': 'ItemList',
      '@id': 'https://microlink.io/featured#itemlist',
      name: 'Microlink featured on',
      url: 'https://microlink.io/featured',
      numberOfItems: LISTINGS.length,
      itemListElement: LISTINGS.map(({ name, url }, index) => ({
        '@type': 'ListItem',
        position: index + 1,
        name,
        url
      }))
    })
  })
})
