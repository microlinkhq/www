import React from 'react'
import { Link } from 'components/elements/Link'

import { faqFromItems, sdkExample } from 'components/patterns/FeatureStory'
import { FEATURE_TOC } from 'components/patterns/FeatureStory/features'

export const META = {
  title: 'Proxy API: Automatic Unblocker for Hard Targets',
  description:
    'With any API key, Microlink can retry page HTML requests blocked by Cloudflare, DataDome or Akamai through proxy tiers up to residential IPs.'
}

export const HERO = {
  title: 'Proxy Resolution',
  tag: 'PRO',
  description:
    "When a site blocks a page's HTML, Microlink can retry the request through proxy tiers up to residential IPs. Any API key works, the free one included. No proxy list to manage."
}

export const OVERVIEW = {
  title: 'Automatic for page HTML.',
  body: (
    <>
      When Microlink detects an antibot block on a page’s HTML, a request with
      an API key can retry through proxy tiers up to residential IPs. Without a
      key, it fails with <code>EPROXYNEEDED</code>. This covers metadata,
      markdown, text, HTML and extraction. With a key, a screenshot or PDF
      blocked by a bot wall is retried from that HTML. Set{' '}
      <Link href='/docs/api/parameters/proxy'>proxy</Link> to a country or your
      own server to route the whole capture.
    </>
  ),
  bullets: [
    'Blocked page HTML requests can escalate through managed proxy tiers',
    'proxy.location pins the exit to a two-letter country code',
    'Detects Cloudflare, DataDome, Akamai and similar defenses',
    'EPROXYNEEDED: a blocked page or video, without an API key',
    'Automatic for metadata, markdown, text, HTML and extraction',
    'With a key, blocked screenshots and PDFs are retried from that HTML'
  ]
}

export const PARAMS = {
  title: 'How proxy routing is controlled.',
  rows: [
    {
      name: 'proxy',
      type: 'string | object',
      description:
        '{ location } to pin a country, or { url } for your own proxy. Leave it out for automatic retries on page HTML.',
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
      description:
        'An antibot block on page HTML, or a blocked video, audio file or YouTube transcript, on a request without an API key.',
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
      description: 'With an API key, blocked page HTML can be retried.',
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
      title: 'Screenshot through a proxy',
      description: 'Set an exit country for the capture.',
      snippet: sdkExample(`const { url } = await microlink.screenshot(
  'https://hard-target.com/pricing',
  { proxy: { location: 'us' } }
)`)
    },
    {
      id: 'with-ttl',
      title: 'Cache the result',
      description: 'A cache hit does not go through the proxy again.',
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
    'website-screenshot/proxy-geolocation',
    'website-to-markdown/blocked-sites'
  ],
  title: 'Reach the page, then capture it.'
}

export const FAQ_ITEMS = faqFromItems([
  {
    question: 'How does the automatic proxy work?',
    text: 'When Microlink detects an antibot block on a page’s HTML, a request with an API key can retry through managed proxy tiers, up to residential IPs. This covers metadata, markdown, text, HTML and extraction. Some sites may still block it.'
  },
  {
    question: 'When do I need a proxy?',
    text: 'When a target blocks direct access, as sites behind Cloudflare, DataDome or Akamai often do. For page HTML, a request with an API key can retry through the proxy automatically. Without one, it returns EPROXYNEEDED, which is your signal to add a key. With one, a blocked screenshot or PDF is retried from that HTML. If the wall holds, the request returns EPROXYNEEDED. Set proxy.location or proxy.url to route the whole capture through a proxy.'
  },
  {
    question: 'Is proxy available on the free plan?',
    text: 'Yes. Every API key, the free one included, comes with automatic proxy retries for page HTML, up to residential IPs, and can set proxy.location or proxy.url. Without a key, a detected antibot block on page HTML returns EPROXYNEEDED.'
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
    text: 'Yes. Pass your proxy server as proxy.url and Microlink routes through your own server. If a page’s HTML is still blocked, Microlink may retry it through its managed proxy.'
  },
  {
    question: 'Does proxy compose with other options?',
    text: 'Yes. proxy stacks with headers, ttl and automation options on the same request, so one call can use a chosen proxy, forward a session cookie, and cache the result.'
  }
])
