import { describe, expect, test } from 'vitest'

import {
  LISTINGS,
  hostnameOf
} from '../../../../../src/components/pages/featured/listings'

describe('featured listings', () => {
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
