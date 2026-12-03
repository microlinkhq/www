import React from 'react'
import { Link } from 'components/elements/Link'

import { faqFromItems, sdkExample } from 'components/patterns/FeatureStory'
import {
  FREE_PLAN_CONCURRENT_REQUESTS,
  FREE_PLAN_FUNCTION_CODE_SIZE,
  FREE_PLAN_REQUESTS_PER_DAY
} from 'helpers/free-tier'
import {
  FREE_PLAN_FUNCTION_TIMEOUT_SECONDS,
  PRO_PLAN_FUNCTION_TIMEOUT_SECONDS
} from 'helpers/plan-timeouts'

export const META = {
  title: 'Browser Functions API: microlink.function()',
  description:
    'Write a function, get a value. microlink.function() ships JavaScript to a sandbox with full Puppeteer, npm on the fly, and profiling — a browser boots only when your code touches the page.'
}

export const HERO = {
  title: 'Browser Functions',
  description:
    'Write a function. Get a value. microlink.function() runs your JavaScript in a sandbox — the browser is optional and boots only when your code touches the page.'
}

export const OVERVIEW = {
  title: 'Browser optional. Value guaranteed.',
  body: (
    <>
      <code>microlink.function(url, code)</code> ships a plain function to a
      remote sandbox — serialization, compression, and the API call are handled
      for you. Reference <code>page</code> for the full{' '}
      <Link href='/docs/guides/function/browser-interaction'>
        Puppeteer page
      </Link>
      ; skip it and no browser starts at all. See the{' '}
      <Link href='/docs/api/parameters/function'>function parameter</Link>.
    </>
  ),
  bullets: [
    'No page reference → no browser — faster, cheaper compute',
    'require() any npm package — installed on the fly and cached',
    'A throw still resolves: isFulfilled is false, value holds the error',
    'profiling.phases breaks down install / build / spawn / run'
  ]
}

export const PARAMS = {
  title: 'What function() forwards.',
  rows: [
    {
      name: 'url',
      type: 'string',
      description: 'Target page; navigated only when the function reads page.',
      href: '/docs/api/parameters/url'
    },
    {
      name: 'function',
      type: 'string | Function',
      description:
        'The code to run remotely — function() serializes it for you.',
      href: '/docs/api/parameters/function'
    },
    {
      name: 'scope options',
      type: 'object',
      description:
        'Extra options are forwarded into the function scope for reuse.',
      href: '/docs/api/parameters/function'
    },
    {
      name: 'proxy',
      type: 'string | object',
      description:
        '{ location } to pin a country, or { url } for your own proxy. Leave it out for automatic retries on page HTML.',
      href: '/docs/api/parameters/proxy'
    },
    {
      name: 'ttl',
      type: 'string | number',
      description: 'Cache repeated executions within a freshness window.',
      href: '/docs/api/parameters/ttl'
    }
  ]
}

export const EXAMPLES = {
  title: 'Canonical function() snippets.',
  panels: [
    {
      id: 'no-browser',
      title: 'No page, no browser',
      description: 'Plain compute — Chrome never boots, so it stays fast.',
      snippet: sdkExample(`const { value } = await microlink.function(
  'https://example.com',
  () => 40 + 2
)
// → 42`)
    },
    {
      id: 'page-eval',
      title: 'Puppeteer page.$eval',
      description: 'Reference page and a headless browser is navigated first.',
      snippet: sdkExample(`const { value } = await microlink.function(
  'https://example.com',
  ({ page }) => page.$eval('h1', el => el.textContent)
)
// → 'Example Domain'`)
    },
    {
      id: 'cheerio',
      title: 'require() cheerio',
      description: 'Deps are detected, installed on the fly, and cached.',
      snippet: sdkExample(`await microlink.function(
  'https://news.ycombinator.com',
  async ({ page }) => {
    const cheerio = require('cheerio')
    const $ = cheerio.load(await page.content())
    return $('.titleline > a').map((i, el) => $(el).text()).toArray()
  }
)`)
    },
    {
      id: 'with-proxy',
      title: 'function() behind a proxy',
      description: 'Same sandbox, residential exit for hard targets.',
      snippet: sdkExample(`const { value } = await microlink.function(
  'https://protected-target.com',
  ({ page }) => page.title(),
  { proxy: { location: 'us' } }
)`)
    },
    {
      id: 'with-ttl',
      title: 'Cache a repeated run',
      description: 'ttl returns the stored value instead of executing again.',
      snippet: sdkExample(`const { value } = await microlink.function(
  url,
  ({ page }) => page.$eval('h1', el => el.textContent),
  { ttl: '1h' }
)`)
    }
  ]
}

export const RELATED = {
  relatedSlugs: ['automation', 'scraping', 'proxy', 'headers', 'ttl'],
  title: 'Compose around your function.'
}

export const FAQ_ITEMS = faqFromItems([
  {
    question: 'When does microlink.function() start a browser?',
    text: 'Only when your code references page. Without it, Microlink skips the headless browser entirely, so plain compute runs faster and cheaper. Reference page to get the full Puppeteer API for clicks, waits, and evaluation. How we measured the speedup is in the post on optimizing Microlink Functions.',
    answer: (
      <div>
        Only when your code references <code>page</code>. Without it, Microlink
        skips the headless browser entirely, so plain compute runs faster and
        cheaper. Reference <code>page</code> to get the full Puppeteer API for
        clicks, waits, and evaluation. How we measured the speedup is in the
        post on{' '}
        <Link href='/blog/optimizing-microlink-functions'>
          optimizing Microlink Functions
        </Link>
        .
      </div>
    )
  },
  {
    question: 'Is function() available on the free plan?',
    text: `Yes. On the free plan, with or without an API key, a function runs for up to ${FREE_PLAN_FUNCTION_TIMEOUT_SECONDS} seconds with 64 MB of memory, ${FREE_PLAN_FUNCTION_CODE_SIZE} bytes of code, same-origin requests only and up to ${FREE_PLAN_CONCURRENT_REQUESTS} concurrent requests. The free API key adds ${FREE_PLAN_REQUESTS_PER_DAY}\u00a0requests a day. Paid plans raise the limits to ${PRO_PLAN_FUNCTION_TIMEOUT_SECONDS} seconds, 128 MB, unlimited code size and unrestricted outgoing requests.`
  },
  {
    question: 'When should I use function() instead of extract()?',
    text: 'Start with extract() — declarative CSS-selector rules are shorter and easier to maintain. Escalate to function() when you need to click, wait, compute, or orchestrate custom logic that rules cannot express.'
  },
  {
    question: 'What happens if my function throws?',
    text: 'The promise still resolves: result.isFulfilled comes back false and result.value carries the error as { name, message } so you handle failures in your own code.'
  },
  {
    question: 'Can I require() npm packages?',
    text: 'Yes. Any require() call is detected, installed on the fly into the sandbox, and cached for later runs. Pin a version with require("cheerio@1.0.0").'
  }
])
