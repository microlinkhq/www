import { describe, expect, test } from 'vitest'

import heroDemoRequests from '../../../../../../src/components/pages/home/hero-demo-requests'
import {
  CYCLE,
  DEFAULT_URLS,
  demoPick,
  derive,
  isDemoSite,
  searchDemoByUrl
} from '../../../../../../src/components/pages/home/hero/constants'
import { PROVIDERS } from '../../../../../../src/components/pages/home/hero/providers'
import { precacheKeys } from '../../../../../../src/components/pages/home/hero/use-precache-demos'
import {
  MAPS_EXAMPLE,
  SEARCH_EXAMPLE
} from '../../../../../../src/components/pages/home/catalog'

const { SNAPSHOT_DEMOS } = heroDemoRequests

describe('hero providers', () => {
  test('lists the highest-demand scraping targets, alphabetically', () => {
    const labels = PROVIDERS.map(({ label }) => label)
    expect(labels).toEqual([
      'Amazon',
      'Facebook',
      'Google Maps',
      'Google Search',
      'Instagram',
      'LinkedIn',
      'TikTok',
      'X/Twitter',
      'YouTube'
    ])
    expect(labels).toEqual([...labels].sort((a, b) => a.localeCompare(b)))
  })

  test('every provider opens a demo that answers without calling the API', () => {
    PROVIDERS.forEach(({ key, demo }) => {
      const { prompt, vertical } = demoPick(demo)
      const D = derive(prompt, vertical)
      expect(D.vertical, key).toBe(vertical)
      expect(heroDemoRequests.snapshotKeyFor(vertical, D.fullUrl), key).toBe(
        demo
      )
    })
  })

  test('every provider icon is a drawable brand mark', () => {
    PROVIDERS.forEach(({ key, icon }) => {
      expect(icon.path, key).toMatch(/^M/)
      expect(icon.hex, key).toMatch(/^[0-9A-F]{6}$/i)
    })
  })

  test('the selected provider is the one whose demo is on screen', () => {
    const maps = demoPick('maps')
    expect(isDemoSite('maps', derive(maps.prompt, maps.vertical).fullUrl)).toBe(
      true
    )
    expect(
      isDemoSite(
        'maps',
        derive('search the web for anything', 'search').fullUrl
      )
    ).toBe(false)
    expect(isDemoSite('facebook', 'https://www.facebook.com/somebody')).toBe(
      true
    )
    expect(isDemoSite('facebook', 'https://www.instagram.com/p/x')).toBe(false)
    expect(isDemoSite('facebook', '')).toBe(false)
  })

  test('precaching covers provider demos that are not in the typing cycle', () => {
    const keys = precacheKeys(CYCLE, PROVIDERS)
    expect(keys).toEqual(
      expect.arrayContaining(['facebook', 'tiktok', 'extract', 'metadata'])
    )
    expect(keys).toContain('maps')
    expect(keys.every(key => SNAPSHOT_DEMOS[key])).toBe(true)
    expect(new Set(keys).size).toBe(keys.length)
  })
})

test('tiktok and linkedin show page data, not a video file', () => {
  expect(demoPick('tiktok').vertical).toBe('metadata')
  expect(demoPick('metadata').vertical).toBe('metadata')
})

describe('google maps search demo', () => {
  test('the saved results and the bundled fallbacks search the same queries', () => {
    expect(SNAPSHOT_DEMOS.maps.search.query).toBe(MAPS_EXAMPLE.query)
    expect(SNAPSHOT_DEMOS.search.search.query).toBe(SEARCH_EXAMPLE.query)
    expect(SNAPSHOT_DEMOS.search.search.type).toBeUndefined()
  })

  test('types a maps query and answers with the saved places', () => {
    const { prompt, vertical } = demoPick('maps')
    expect(prompt).toBe(`search google maps for ${MAPS_EXAMPLE.query}`)
    expect(vertical).toBe('search')
    const D = derive(prompt)
    expect(D.vertical).toBe('search')
    expect(D.fullUrl).toBe(
      `https://www.google.com/maps/search/${encodeURIComponent(
        MAPS_EXAMPLE.query
      )}`
    )
    const demo = searchDemoByUrl(D.fullUrl)
    expect(demo.example).toBe(MAPS_EXAMPLE)
    expect(demo.opts).toEqual({ type: 'maps' })
  })

  test('a plain web search keeps the web results', () => {
    const D = derive(`search the web for ${SEARCH_EXAMPLE.query}`)
    expect(searchDemoByUrl(D.fullUrl).example).toBe(SEARCH_EXAMPLE)
    expect(searchDemoByUrl(D.fullUrl).opts).toBeUndefined()
  })

  test('maps in the query stays a web search, and maps in the command opens Google Maps', () => {
    expect(derive('search the web for subway maps').fullUrl).toBe(
      DEFAULT_URLS.search
    )
    expect(derive('search google for maps').fullUrl).toBe(DEFAULT_URLS.search)
    expect(derive('search maps for restaurants madrid').fullUrl).toBe(
      SNAPSHOT_DEMOS.maps.url
    )
  })

  test('an unknown search URL falls back to web search', () => {
    expect(searchDemoByUrl('https://example.com').example).toBe(SEARCH_EXAMPLE)
  })
})
