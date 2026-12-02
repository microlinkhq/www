import { describe, expect, test } from 'vitest'

import {
  LISTINGS,
  hostnameOf
} from '../../../../../src/components/pages/featured/listings'

const COMPETITOR_HOSTS = [
  'blog.gcrawlai.com',
  'cardscope.dev',
  'lilachbullock.com',
  'mdisbetter.com',
  'renderkit.tech',
  'renderscreenshot.com',
  'screenshotapi.to',
  'screenshotapis.com',
  'screenshotengine.com',
  'screenshotone.com',
  'snap-render.com',
  'urlpipe.dev'
]

describe('featured listings', () => {
  test('no listing is a competitor pitch or a passing mention', () => {
    const hosts = LISTINGS.map(({ url }) => hostnameOf(url))
    expect(hosts.filter(host => COMPETITOR_HOSTS.includes(host))).toEqual([])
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
