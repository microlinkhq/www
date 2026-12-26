import { CACHE_TTL_RANGE } from '../../../../helpers/plan-timeouts'

export const CONTENT = {
  slug: 'website-metadata/blocked-sites',
  head: {
    title: 'Fix link previews blocked by Cloudflare with a proxy',
    description:
      'A bot challenge turns every card into “Just a moment…”. Any API key resolves the proxy automatically, then you cache the real title and image.'
  },
  hero: {
    title: 'Fix link previews blocked by Cloudflare and other bot protection',
    intro:
      'Fix a link preview blocked by Cloudflare, DataDome or Akamai, where a challenge page stands in for the title, description and image. Chat apps, bookmark managers, CRMs and newsletter editors hit this on the links their users share most. With any API key the Metadata API resolves its [built-in proxy](/features/proxy) automatically, so the link unfurls into the real card.',
    cta: { label: 'Start with the Metadata API', href: '/metadata' }
  },
  problem: {
    eyebrow: 'The problem',
    title: 'A Cloudflare challenge page has no metadata worth showing',
    paragraphs: [
      'Antibot services answer automated requests with a verification page. Its title is “Just a moment…”, its description is empty and it has no image, so a naive unfurler renders that for every link to the site. News outlets, marketplaces and social networks sit behind this kind of protection, and those are the links people paste most.',
      'The usual fixes do not hold. Changing the user agent does not help when the target is judging the origin IP, and datacenter ranges are the first ones it rejects. Renting a proxy list means rotating IPs, watching ban rates and paying a second vendor, all to keep a feature working that should be one HTTP call.',
      'With an API key, the free one included, [automatic proxy resolution](/docs/api/parameters/proxy) is on by default: when a request hits a 403, Microlink identifies the [antibot provider](/features/antibot) and escalates through proxy tiers, ending on residential exits, until one gets through, then caches that tier for the domain. On the free endpoint the same block fails with [EPROXYNEEDED](/docs/api/basics/error-codes#eproxyneeded) instead of handing you the challenge page as metadata.'
    ]
  },
  how: {
    title: 'How to unfurl protected links through the built-in proxy',
    intro:
      'Send protected links with your API key, or start on the free endpoint and move only the EPROXYNEEDED links to the key, then cache the preview so the proxy path runs once per URL. The [proxy guide](/docs/guides/common/proxy) covers the same pattern for every workflow.',
    steps: [
      {
        label: '1 · Metadata with an API key',
        sdk: "const { title, description, image } = await microlink.metadata(\n  'https://hard-target.com/article'\n)",
        note: 'The client carries your API key, so a blocked request escalates through the proxy tiers with no parameter to add. The response is the usual normalized object: title, description, image, logo, publisher and the rest.'
      },
      {
        label: '2 · Free endpoint first, API key when blocked',
        sdk: "const freeTier = createClient()\n\nconst preview = async url => {\n  try {\n    return await freeTier.metadata(url)\n  } catch (error) {\n    if (error.code !== 'EPROXYNEEDED') throw error\n    return microlink.metadata(url, { retry: 3, ttl: '1d' })\n  }\n}",
        note: 'Most links unfurl on the free endpoint. EPROXYNEEDED marks the ones behind antibot protection, and only those move to the keyed client, where retry adds server-side attempts and ttl caches the unblocked preview for a day.'
      },
      {
        label: '3 · The same request in any language',
        request: {
          url: 'https://hard-target.com/article',
          params: {
            meta: { title: true, description: true, image: true }
          },
          pro: true
        },
        note: 'The proxy comes with every API key, so the URL targets pro.microlink.io with your API key as a header and no proxy parameter. The meta object keeps detection to the three fields a card renders.'
      }
    ],
    params: [
      {
        name: 'proxy',
        href: '/docs/api/parameters/proxy',
        note: 'Automatic with any API key, no value needed. Pass location to pin a country or url for your own proxy server.'
      },
      {
        name: 'retry',
        href: '/docs/api/parameters/retry',
        note: 'Server-side retries with exponential backoff on unexpected browser errors. Default 2.'
      },
      {
        name: 'ttl',
        href: '/docs/api/parameters/ttl',
        note: `How long the unblocked preview stays cached, from ${CACHE_TTL_RANGE}. Default 24 hours. Any API key.`
      },
      {
        name: 'meta',
        href: '/docs/api/parameters/meta',
        note: 'Restrict detection to title, description and image for a lighter request.'
      },
      {
        name: 'ping',
        href: '/docs/api/parameters/ping',
        note: 'On by default: image and logo URLs are verified as reachable before they are returned.'
      }
    ],
    outro:
      'Confirm the route with the x-fetch-mode response header: any value ending in -proxy, such as fetch-proxy or prerender-proxy, means the request went through the proxy.'
  },
  why: {
    title: 'Why link previews need the proxy inside the metadata API',
    intro:
      'Unfurling a link is one step in your product. It should stay one step even when the target pushes back.',
    cards: [
      {
        kicker: 'Provider-aware',
        title: 'The route depends on who is blocking.',
        body: 'Microlink identifies which antibot provider is behind a 403 and escalates through proxy tiers until one gets through. The tier that worked is cached per domain, so the next link to the same site unfurls without the climb.',
        note: 'The same API key unblocks [Markdown from bot-protected pages](/use-cases/website-to-markdown/blocked-sites). A screenshot blocked by a bot wall is redrawn from the HTML that got through. Set [proxy.location](/use-cases/website-screenshot/proxy-geolocation) or proxy.url to route the whole capture.'
      },
      {
        kicker: 'Explicit signal',
        title: 'EPROXYNEEDED instead of a wrong preview.',
        body: 'On the free endpoint a detected block fails with a code you can catch. Your app moves that link to your API key or falls back to a plain link, and it never renders “Just a moment…” as the headline of a story.',
        note: 'The error surfaces on the free endpoint. Automatic proxy resolution comes with every API key, the free one included; see [pricing](/pricing) for the plans.'
      },
      {
        kicker: 'Cached unfurls',
        title: 'The proxy runs once per URL, the cache serves the rest.',
        body: 'Chat apps and feeds unfurl the same link thousands of times. With ttl and staleTtl the proxied preview is served from the cache while a fresh copy is fetched in the background, and cache hits do not count against your quota.',
        note: 'When not to: the proxy gets past bot blocks, not logins or paywalls. Content behind authentication needs [forwarded headers](/docs/guides/metadata/private-pages), and only where you are permitted to fetch it.'
      }
    ]
  },
  faq: [
    {
      question: 'Why does my link preview show “Just a moment…” as the title?',
      answer:
        'The site sits behind antibot protection and answered the request with a verification page. An extractor that does not notice the block reads that page’s title and its empty description. Microlink flags a detected block with the EPROXYNEEDED error code, so you can send that link to your API key instead of storing a wrong card.'
    },
    {
      question: 'How do I fix a link preview blocked by Cloudflare?',
      answer:
        'Send the same metadata request with an API key, no extra parameter. Microlink identifies the protection in front of the site, escalates through proxy tiers up to residential and returns the normalized title, description and image. Cache the result with ttl so the proxy path runs once per URL.'
    },
    {
      question: 'Is the metadata API proxy included with an API key?',
      answer:
        'Yes. Automatic proxy resolution is part of every API key, the free one included, with no separate proxy subscription and no IP list to manage. If you already pay for a proxy service, you can pass it as proxy.url instead.'
    },
    {
      question: 'Can I pin the metadata proxy to a specific country?',
      answer:
        'Yes. Pass proxy.location with an ISO 3166-1 alpha-2 country code and the request exits from that country. See [region-specific metadata](/use-cases/website-metadata/localized-metadata) for combining it with the Accept-Language header.'
    },
    {
      question: 'Does every link preview request need an API key?',
      answer:
        'No. Most sites answer a direct request on the free endpoint. Catch EPROXYNEEDED and send only those links to your API key, then let the cache serve the repeats. With a key the proxy only kicks in after a 403, so open sites stay on the direct route.'
    }
  ],
  cta: {
    headlinePrefix: 'Ready to unfurl',
    headlineAccent: 'every link',
    body: 'No option, no proxy list, real previews for the sites that block everyone else. Get your free API key and fix your first blocked preview today.',
    href: '/metadata',
    label: 'Unblock link previews'
  },
  howTo: {
    name: 'How to unfurl links to bot-protected sites',
    steps: [
      {
        title: 'Request the metadata with an API key',
        description:
          'Call the Metadata API with the shared URL and your API key. A blocked request escalates through proxy tiers automatically and returns the normalized title, description and image.'
      },
      {
        title:
          'Start on the free endpoint and move blocked links to your API key',
        description:
          'Request the metadata on the free endpoint first. When it fails with EPROXYNEEDED, send that link to the keyed client with retry for intermittent challenges and ttl to cache the unblocked preview.'
      },
      {
        title: 'Call the API URL and verify the route',
        description:
          'Call pro.microlink.io with your API key as a header and check that the x-fetch-mode response header ends in -proxy, which confirms the request went through the proxy.'
      }
    ]
  }
}
