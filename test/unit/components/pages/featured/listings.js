import { describe, expect, test } from 'vitest'

import {
  LISTING_GROUPS,
  LISTINGS,
  hostnameOf
} from '../../../../../src/components/pages/featured/listings'

describe('featured listings', () => {
  test('every group has a title, a description and at least one listing', () => {
    for (const group of LISTING_GROUPS) {
      expect(group.id).toMatch(/^[a-z-]+$/)
      expect(group.title).toBeTruthy()
      expect(group.description).toBeTruthy()
      expect(group.listings.length).toBeGreaterThan(0)
    }
  })

  test('group ids are unique', () => {
    const ids = LISTING_GROUPS.map(({ id }) => id)
    expect(new Set(ids).size).toBe(ids.length)
  })

  test.each(LISTINGS.map(listing => [listing.name, listing]))(
    '%s links to an external https page',
    (name, { url, description }) => {
      expect(new URL(url).protocol).toBe('https:')
      expect(hostnameOf(url)).not.toMatch(/microlink\.io$/)
      expect(description).toBeTruthy()
      expect(description).not.toContain('—')
    }
  )

  test('a listing appears once', () => {
    const urls = LISTINGS.map(({ url }) => url)
    expect(new Set(urls).size).toBe(urls.length)
  })

  test('hostnameOf drops the www prefix', () => {
    expect(hostnameOf('https://www.saashub.com/microlink')).toBe('saashub.com')
    expect(hostnameOf('https://toolsgrid.ai/tool/microlink')).toBe(
      'toolsgrid.ai'
    )
  })
})
