import React from 'react'
import { Link } from 'components/elements/Link'

import { faqFromItems, sdkExample } from 'components/patterns/FeatureStory'
import { FEATURE_TOC } from 'components/patterns/FeatureStory/features'

export const META = {
  title: 'Proxy API: Automatic Unblocker for Hard Targets',
  description:
    'With any API key, Microlink retries blocked requests through proxy tiers up to residential IPs. Automatic for Cloudflare, DataDome and Akamai.'
}

export const HERO = {
  title: 'Proxy Resolution',
  tag: 'PRO',
  description:
    'No option to set. No proxy list to manage. With any API key, the free one included, Microlink retries blocked requests through proxy tiers up to residential IPs.'
}

export const OVERVIEW = {
  title: 'The unblocker is automatic.',
  body: (
    <>
      When a target blocks a request sent with an API key, Microlink retries it
      through proxy tiers up to residential IPs. Without a key, the request
      fails with <code>EPROXYNEEDED</code>. Set{' '}
      <Link href='/docs/api/parameters/proxy'>proxy</Link> only to pin a country
      or bring your own pool. Works on every product: screenshot, markdown,
      extract, run.
    </>
  ),
  bullets: [
    'Blocked requests escalate through managed proxy tiers, with nothing to rotate',
    'proxy.location pins the exit to a two-letter country code',
    'Bypasses Cloudflare, DataDome, Akamai and similar defenses',
    'EPROXYNEEDED tells you when a request without a key needs one',
    'Works on every product: screenshot, markdown, extract, run',
    'BYO proxy: pass your own server as proxy.url'
  ]
}

export const PARAMS = {
  title: 'How proxy routing is controlled.',
  rows: [
    {
      name: 'proxy',
      type: 'string | object',
      description:
        '{ location } to pin a country, or { url } for your own proxy. Leave it out for the automatic one.',
      href: '/docs/api/parameters/proxy'
    },
    {
      name: 'proxy.location',
      type: 'string',
      description: 'Pin the proxy exit to a two-letter country code.',
      href: '/docs/api/parameters/proxy/location'
    },
    {
      name: 'url',
      type: 'string',
      description: 'Target page reached through the proxy when set.',
      href: '/docs/api/parameters/url'
    },
    {
      name: 'EPROXYNEEDED',
      type: 'error code',
      description: 'The target blocked a request sent without an API key.',
      href: '/docs/api/parameters/proxy'
    },
    {
      name: 'ttl',
      type: 'string | number',
      description: 'Cache proxied responses so repeat calls skip the proxy.',
      href: '/docs/api/parameters/ttl'
    }
  ]
}

export const EXAMPLES = {
  title: 'Unblock hard targets.',
  panels: [
    {
      id: 'auto-unblock',
      title: 'Auto-unblock',
      description: 'With an API key, blocked requests go through the proxy.',
      snippet: sdkExample(`const markdown = await microlink.markdown(
  'https://hard-target.com/article'
)`)
    },
    {
      id: 'eproxyneded',
      title: 'Handle EPROXYNEEDED',
      description: 'Start without a key, then retry blocked pages with one.',
      snippet: sdkExample(`const keyless = createClient()

try {
  await keyless.metadata(url)
} catch (error) {
  if (error.code !== 'EPROXYNEEDED') throw error
  await microlink.metadata(url)
}`)
    },
    {
      id: 'pin-location',
      title: 'Pin the exit country',
      description: 'proxy.location routes the request through that country.',
      snippet: sdkExample(`const { title } = await microlink.metadata(url, {
  proxy: { location: 'fr' }
})`)
    },
    {
      id: 'byo-proxy',
      title: 'Bring your own proxy',
      description: 'Pass proxy.url to route through your own pool.',
      snippet: sdkExample(`const { url } = await microlink.screenshot(
  'https://hard-target.com',
  { proxy: { url: process.env.PROXY_URL } }
)`)
    },
    {
      id: 'screenshot',
      title: 'Screenshot behind a wall',
      description: 'The same automatic unblocker on visual capture.',
      snippet: sdkExample(`const { url } = await microlink.screenshot(
  'https://hard-target.com/pricing'
)`)
    },
    {
      id: 'with-ttl',
      title: 'Cache the unblocked result',
      description: 'ttl keeps repeat calls off the proxy path.',
      snippet: sdkExample(`const md = await microlink.markdown(url, {
  ttl: '1d'
})`)
    }
  ]
}

export const RELATED = {
  relatedSlugs: ['antibot', 'headers', 'scraping', 'ttl'],
  title: 'Reach and read hard targets.'
}

export const TOC = [
  ...FEATURE_TOC.slice(0, 4),
  { id: 'use-cases', label: 'Use cases' },
  FEATURE_TOC[4]
]

export const RELATED_USE_CASES = {
  useCases: [
    'proxy/scrape-cloudflare-protected-sites',
    'proxy/fix-403-and-429-errors',
    'proxy/geo-blocked-websites',
    'proxy/rotating-proxy-alternative',
    'website-screenshot/built-in-proxy',
    'website-to-markdown/blocked-sites'
  ],
  title: 'Reach the page, then capture it.'
}

export const FAQ_ITEMS = faqFromItems([
  {
    question: 'How does the automatic proxy work?',
    text: 'When a target blocks a request sent with an API key, Microlink retries it through managed proxy tiers, up to residential IPs. There is no option to set and no proxy list to rotate.'
  },
  {
    question: 'When do I need a proxy?',
    text: 'When a target blocks direct access, as sites behind Cloudflare, DataDome or Akamai often do. With an API key, the proxy starts automatically. Without one, the API returns EPROXYNEEDED, which is your signal to add a key.'
  },
  {
    question: 'Is proxy available on the free plan?',
    text: 'Yes. Every API key, the free one included, comes with the automatic proxy, up to residential IPs. Requests without a key return EPROXYNEEDED when a target needs it.'
  },
  {
    question: 'Can I choose which country the proxy exits from?',
    answer: (
      <div>
        Yes. Pass{' '}
        <Link href='/docs/api/parameters/proxy/location'>proxy.location</Link>{' '}
        with a two-letter country code such as fr or jp. The request routes
        through that country. location and a custom proxy URL are exclusive.
      </div>
    ),
    text: 'Yes. Pass proxy.location with a two-letter country code such as fr or jp. The request routes through that country. location and a custom proxy URL are exclusive.'
  },
  {
    question: 'Can I bring my own proxy?',
    text: 'Yes. Pass your proxy server as proxy.url and Microlink routes through your own pool while still handling the browser, retries and errors.'
  },
  {
    question: 'Does proxy compose with other options?',
    text: 'Yes. proxy stacks with headers, ttl and automation options on the same request, so one call can unblock a target, forward a session cookie, and cache the result.'
  }
])
