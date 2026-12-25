import React from 'react'
import { beforeEach, describe, expect, test, vi } from 'vitest'

import { trackEvent } from '../../../src/helpers/gtag'
import { headingsOf } from '../../utils/headings'
import { renderMarkup, textOf } from '../../utils/render-markup'

const clicks = vi.hoisted(() => [])

vi.mock('helpers/gtag', () => ({ trackEvent: vi.fn() }))
vi.mock('components/patterns/RaceContainer/RaceContainer', () => ({
  default: () => null
}))
vi.mock('components/pages/embed', () => ({ InteractiveExample: () => null }))
vi.mock(
  '../../../src/components/patterns/ProductStory/alternative-hero-actions',
  () => ({
    AlternativeHeroActions: ({ cta, secondaryHref, onClick }) => {
      clicks.push(onClick)
      return <a href={secondaryHref}>{cta}</a>
    }
  })
)

const LEADS = [
  [
    'screenshotapi',
    /Screenshots [\d.]+× faster on average than ScreenshotAPI in our benchmark, plus metadata, link previews, and remote JS under the same key\./
  ],
  [
    'screenshotmachine',
    /One API for apps and AI agents: screenshots [\d.]+× faster on average than Screenshot Machine, plus metadata, link previews, and remote JS\./
  ],
  [
    'screenshotone',
    /Screenshots [\d.]+× faster on average than ScreenshotOne in our benchmark, plus PDFs and metadata from one API\./
  ]
]

const DEMO_HEROES = [
  ['apiflash', 'The ApiFlash alternative for production use', '/screenshot'],
  [
    'screenshotapi',
    'The ScreenshotAPI alternative for link previews and metadata',
    '/screenshot'
  ],
  [
    'screenshotlayer',
    'The Screenshotlayer alternative for more throughput',
    '/screenshot'
  ],
  [
    'screenshotmachine',
    'The Screenshot Machine alternative for the whole browser API',
    '/screenshot'
  ],
  [
    'screenshotone',
    'The ScreenshotOne alternative for faster cold starts',
    '/screenshot'
  ],
  ['thumio', 'The Thum.io alternative for fully loaded pages', '/screenshot'],
  [
    'urlbox',
    'The Urlbox alternative for better cost per render',
    '/screenshot'
  ],
  ['embedly', 'The Embedly alternative for one shared request quota', '/embed'],
  ['iframely', 'The Iframely alternative for pricing by the request', '/embed'],
  [
    'cloudflare',
    'The Cloudflare alternative for screenshots with no setup',
    '/screenshot'
  ],
  [
    'url2png',
    'The URL2PNG alternative for screenshots, PDF, and metadata',
    '/screenshot'
  ],
  [
    'firecrawl',
    'The Firecrawl alternative for one flat price per request',
    '/markdown'
  ],
  [
    'context-dev',
    'The Context.dev alternative for brand data in one request',
    '/metadata'
  ]
]

const LIVE_DEMOS = [
  [
    'cloudflare',
    ['LIVE_SCREENSHOT_URL', '&embed=screenshot.url'],
    [
      'Cloudflare Browser Run',
      'cookie banners already',
      'Storing, caching, and serving it'
    ]
  ],
  [
    'url2png',
    ['UNAVATAR_SCREENSHOT_URL'],
    ['One response: metadata, a screenshot URL, and a PDF URL']
  ],
  ['firecrawl', ['LIVE_MARKDOWN_URL'], []],
  ['context-dev', ['LIVE_METADATA_URL'], []]
]

const HEROES = import.meta.glob('../../../src/components/pages/*/hero.js')

const renderHero = async slug => {
  const { Hero } = await HEROES[
    `../../../src/components/pages/${slug}/hero.js`
  ]()
  return renderMarkup(<Hero />)
}

const plain = html =>
  textOf(html.replace(/&nbsp;|\u00a0/g, ' '))
    .replace(/\s+/g, ' ')
    .trim()

beforeEach(() => {
  clicks.length = 0
  trackEvent.mockClear()
})

test.each(LEADS)(
  '%s leads with what the reader gets and keeps the competitor fact',
  async (slug, lead) => {
    expect(plain(await renderHero(slug))).toMatch(lead)
  }
)

test('serpapi leads with what the reader gets', async () => {
  const { HERO } = await import('../../../src/components/pages/serpapi/shared')
  expect(plain(renderMarkup(<>{HERO.description}</>))).toBe(
    'Microlink Search gives apps and AI agents Google results as JSON across ten surfaces, from web to patents. Each search is one request against a monthly quota, with no hourly tier.'
  )
})

describe.each(DEMO_HEROES)('%s hero', (slug, title, productHref) => {
  test('names the competitor and links to the product', async () => {
    const html = await renderHero(slug)
    expect(plain(headingsOf(html)[0].text)).toBe(title)
    expect(html).toContain(`<a href="${productHref}">alternative-${slug}:hero`)
  })

  test('tracks a click with its competitor', async () => {
    await renderHero(slug)
    clicks[0]()
    expect(trackEvent).toHaveBeenCalledWith('alternative cta', {
      competitor: slug
    })
  })
})

test.each(LIVE_DEMOS)(
  '%s hero links to its live request in a new tab',
  async (slug, [name, suffix = ''], terminals) => {
    const shared = await import(
      `../../../src/components/pages/${slug}/shared.js`
    )
    const html = await renderHero(slug)
    const href = `${shared[name]}${suffix}`.replaceAll('&', '&amp;')
    expect(html).toMatch(
      new RegExp(
        `href="${href.replace(
          /[.*+?^${}()|[\]\\]/g,
          '\\$&'
        )}"[^>]*target="_blank"[^>]*aria-label="[^"]+"`
      )
    )
    for (const terminal of terminals) expect(plain(html)).toContain(terminal)
  }
)

test('the Firecrawl hero opens with the direct answer', async () => {
  const { DIRECT_ANSWER } = await import(
    '../../../src/components/pages/firecrawl/shared'
  )
  expect(plain(await renderHero('firecrawl'))).toContain(
    DIRECT_ANSWER.replace(/\u00a0/g, ' ')
  )
})

test('the Firecrawl demo link shows the URL it opens', async () => {
  const { Hero } = await import('../../../src/components/pages/firecrawl/hero')
  const [, href, label] = renderMarkup(<Hero />).match(
    /<a [^>]*href="(https:\/\/markdown\.microlink\.io\/[^"]*)"[^>]*>(.*?)<\/a>/
  )
  expect(`https://${label.replace(/<[^>]+>/g, '')}`).toBe(href)
})
