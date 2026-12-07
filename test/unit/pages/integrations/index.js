import React from 'react'
import { describe, expect, test, vi } from 'vitest'

import IntegrationsPage, { Head } from '../../../../src/pages/integrations'
import { renderMarkup } from '../../../utils/render-markup'

vi.mock('components/patterns/Layout', () => ({
  default: ({ children }) => children
}))
vi.mock('components/elements/Meta/Meta', () => ({
  default: props => {
    globalThis.__metaProps = props
    return null
  }
}))

const PAGE_URL = '/integrations'
const SITE_ORIGIN = 'https://microlink.io'

const metaProps = () => {
  renderMarkup(<Head />, { url: PAGE_URL })
  return globalThis.__metaProps
}

const itemList = () =>
  metaProps().structured.find(node => node['@type'] === 'CollectionPage')
    .mainEntity.itemListElement

const pageMarkup = () => renderMarkup(<IntegrationsPage />, { url: PAGE_URL })

const cardHrefs = markup =>
  [
    ...markup.matchAll(
      /<a[^>]*href="([^"]+)"[^>]*>[\s\S]*?Explore integration/g
    )
  ].map(([, href]) => href)

const absolute = href =>
  href.startsWith('http') ? href : `${SITE_ORIGIN}${href}`

describe('integrations hub page', () => {
  test('has one h1 named Integrations', () => {
    const headings = pageMarkup().match(/<h1[^>]*>([\s\S]*?)<\/h1>/g)
    expect(headings).toHaveLength(1)
    expect(headings[0]).toContain('Integrations')
  })

  test('leaves the main landmark to Layout', () => {
    expect(pageMarkup()).not.toMatch(/<main[\s>]/)
  })

  test('the ItemList names every rendered card, in order', () => {
    const hrefs = cardHrefs(pageMarkup())
    expect(hrefs.length).toBeGreaterThan(0)
    expect(itemList().map(({ url }) => url)).toEqual(hrefs.map(absolute))
    expect(itemList().map(({ position }) => position)).toEqual(
      hrefs.map((_, index) => index + 1)
    )
  })

  test('every card title is an h2 under the page h1', () => {
    const markup = pageMarkup()
    const titles = markup.match(/<h2[^>]*>[^<]+<\/h2>/g) ?? []
    expect(titles.length).toBeGreaterThanOrEqual(itemList().length)
    for (const { name } of itemList()) {
      expect(titles.some(title => title.includes(`>${name}<`))).toBe(true)
    }
  })

  test('links the automation platforms where Microlink is listed', () => {
    const urls = itemList().map(({ url }) => url)
    expect(urls).toContain('https://zapier.com/apps/microlink/integrations')
    expect(urls).toContain(`${SITE_ORIGIN}/integrations/n8n`)
  })
})
