import { describe, expect, test, vi } from 'vitest'

import {
  MAX_IMAGE_BYTES,
  MIN_IMAGE,
  REQUEST_OPTIONS,
  STATUS_ERROR,
  STATUS_OK,
  STATUS_WARNING,
  THUMBNAIL_MAX_WIDTH,
  checkTags,
  countIssues,
  fixSnippet,
  inspectLink,
  normalizeLink
} from '../../../src/helpers/linkedin-post-inspector'

const STRIPE = {
  title: 'Stripe | Financial Infrastructure to Grow Your Revenue',
  url: 'https://stripe.com/',
  ogTitle: 'Stripe | Financial Infrastructure to Grow Your Revenue',
  ogDescription: 'Stripe is a financial services platform.',
  ogUrl: 'https://stripe.com/',
  ogImage: {
    url: 'https://b.stripecdn.com/og.png',
    width: 2048,
    height: 1024,
    size: 320512,
    size_pretty: '313 kB'
  }
}

const OGP = {
  ...STRIPE,
  ogImage: {
    url: 'https://ogp.me/logo.png',
    width: 300,
    height: 300,
    size: 12700,
    size_pretty: '12.4 kB'
  }
}

const HACKER_NEWS = {
  title: 'Hacker News',
  description: null,
  url: 'https://news.ycombinator.com/',
  image: { url: 'https://news.ycombinator.com/y18.svg', width: 18 },
  ogTitle: null,
  ogDescription: null,
  ogUrl: null,
  ogImage: null
}

const byTag = (checks, tag) => checks.find(check => check.tag === tag)

describe('normalizeLink', () => {
  test.each([
    ['stripe.com', 'https://stripe.com'],
    ['  https://ogp.me  ', 'https://ogp.me']
  ])('accepts %s', (input, url) => {
    expect(normalizeLink(input)).toBe(url)
  })

  test.each(['', '   ', 'not a url', null])('rejects %s', input => {
    expect(normalizeLink(input)).toBeNull()
  })
})

describe('REQUEST_OPTIONS', () => {
  test('reads the four og tags and sizes og:image, bypassing the cache', () => {
    expect(REQUEST_OPTIONS.force).toBe(true)
    expect(Object.keys(REQUEST_OPTIONS.data)).toEqual([
      'ogTitle',
      'ogDescription',
      'ogImage',
      'ogUrl',
      'ogImageContent'
    ])
    expect(REQUEST_OPTIONS.data.ogImage).toEqual({
      selector: 'meta[property="og:image"]',
      attr: 'content',
      type: 'image'
    })
    expect(REQUEST_OPTIONS.data.ogImageContent).toEqual({
      selector: 'meta[property="og:image"]',
      attr: 'content'
    })
    expect(REQUEST_OPTIONS.data.ogTitle.type).toBeUndefined()
  })
})

describe('inspectLink', () => {
  test('returns the data of a single request', async () => {
    const request = vi.fn(async () => ({ data: STRIPE }))
    await expect(
      inspectLink('https://stripe.com', { request })
    ).resolves.toEqual(STRIPE)
    expect(request).toHaveBeenCalledTimes(1)
    expect(request).toHaveBeenCalledWith('https://stripe.com', REQUEST_OPTIONS)
  })
})

describe('checkTags', () => {
  test('passes a page with every tag and a large image', () => {
    const checks = checkTags(STRIPE)
    expect(checks.map(({ status }) => status)).toEqual([
      STATUS_OK,
      STATUS_OK,
      STATUS_OK,
      STATUS_OK
    ])
    expect(byTag(checks, 'og:image').value).toBe(STRIPE.ogImage.url)
    expect(countIssues(checks)).toBe(0)
  })

  test('flags every tag the page lacks, even when the page has a title', () => {
    const checks = checkTags(HACKER_NEWS)
    expect(checks.every(({ status }) => status === STATUS_ERROR)).toBe(true)
    expect(checks.every(({ value }) => value === null)).toBe(true)
    expect(countIssues(checks)).toBe(4)
  })

  test('warns about a small square image', () => {
    const image = byTag(checkTags(OGP), 'og:image')
    expect(image.status).toBe(STATUS_WARNING)
    expect(image.findings.map(({ text }) => text)).toEqual([
      '300 px wide. LinkedIn shows images under 401 px wide as a small thumbnail.',
      'The ratio is 1.00:1. LinkedIn recommends 1.91:1.'
    ])
  })

  test('warns about an image under the minimum size', () => {
    const image = byTag(
      checkTags({
        ...STRIPE,
        ogImage: { ...STRIPE.ogImage, width: 800, height: 419 }
      }),
      'og:image'
    )
    expect(image.findings[0].text).toBe(
      '800 × 419 px is under the 1200 × 627 px minimum LinkedIn asks for.'
    )
  })

  test('fails an image over 5 MB', () => {
    const image = byTag(
      checkTags({
        ...STRIPE,
        ogImage: { ...STRIPE.ogImage, size: 6e6, size_pretty: '6 MB' }
      }),
      'og:image'
    )
    expect(image.status).toBe(STATUS_ERROR)
  })

  test('accepts an image exactly at the minimum and at 5 MB', () => {
    const image = byTag(
      checkTags({
        ...STRIPE,
        ogImage: {
          ...STRIPE.ogImage,
          width: MIN_IMAGE.width,
          height: MIN_IMAGE.height,
          size: MAX_IMAGE_BYTES
        }
      }),
      'og:image'
    )
    expect(image.status).toBe(STATUS_OK)
    expect(image.findings).toEqual([])
  })

  test('treats the thumbnail cutoff as a large card', () => {
    const image = byTag(
      checkTags({
        ...STRIPE,
        ogImage: {
          ...STRIPE.ogImage,
          width: THUMBNAIL_MAX_WIDTH,
          height: MIN_IMAGE.height
        }
      }),
      'og:image'
    )
    expect(image.findings.map(({ text }) => text).join('\n')).not.toMatch(
      /thumbnail/
    )
    expect(image.findings[0].text).toMatch(/1200 × 627/)
  })

  test('warns when the image could not be measured', () => {
    const image = byTag(
      checkTags({ ...STRIPE, ogImage: { url: 'https://stripe.com/og.png' } }),
      'og:image'
    )
    expect(image.status).toBe(STATUS_WARNING)
  })
})

describe('an og:image whose URL does not load', () => {
  const BROKEN = {
    ...STRIPE,
    ogImage: null,
    ogImageContent: 'https://stripe.com/deleted.png'
  }

  test('is reported as an unreadable image, not as a missing tag', () => {
    const image = byTag(checkTags(BROKEN), 'og:image')
    expect(image.value).toBe('https://stripe.com/deleted.png')
    expect(image.status).toBe(STATUS_ERROR)
    expect(image.findings[0].text).toMatch(/does not return an image/)
  })

  test('does not ask to add a second og:image tag', () => {
    expect(fixSnippet(BROKEN, checkTags(BROKEN))).toBe('')
  })
})

describe('fixSnippet', () => {
  test('is empty when nothing is missing', () => {
    expect(fixSnippet(STRIPE, checkTags(STRIPE))).toBe('')
  })

  test('writes one meta tag per missing og tag from what the page has', () => {
    expect(fixSnippet(HACKER_NEWS, checkTags(HACKER_NEWS))).toBe(
      [
        '<meta property="og:title" content="Hacker News" />',
        '<meta property="og:description" content="A clear description of the page." />',
        '<meta property="og:image" content="https://news.ycombinator.com/og-image.png" />',
        '<meta property="og:url" content="https://news.ycombinator.com/" />'
      ].join('\n')
    )
  })

  test('escapes quotes in the suggested content', () => {
    const data = { ...HACKER_NEWS, title: 'Say "hi" & <go>' }
    expect(fixSnippet(data, checkTags(data))).toContain(
      'content="Say &quot;hi&quot; &amp; &lt;go&gt;"'
    )
  })
})
