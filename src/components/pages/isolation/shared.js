import React from 'react'
import { Link } from 'components/elements/Link'

import {
  faqFromItems,
  ProxyHeadersTtlLinks,
  sdkExample
} from 'components/patterns/FeatureStory'

export const META = {
  title: 'Request Isolation: One Browser Context Per Call, SSRF Blocked',
  description:
    'Every Microlink call that renders gets its own incognito browser context: created, used, destroyed. Private and link-local URLs are refused with EFORBIDDENURL before navigation.'
}

export const HERO = {
  title: 'Request Isolation',
  description:
    'Fetch the URLs your users or AI agents send, in isolation. Every call that renders gets its own browser context, destroyed after the response, and private or link-local targets are refused before navigation.'
}

export const OVERVIEW = {
  title: 'Fresh context. Closed network.',
  body: (
    <>
      Each request that renders gets its own incognito browser context, created
      for the call and destroyed after it, so one URL never sees another’s
      cookies, storage, or session. Before any navigation, the target is checked
      for SSRF: private, loopback, and link-local addresses reject with{' '}
      <code>EFORBIDDENURL</code>. Same guarantees on every product and every
      plan. See the{' '}
      <Link href='/docs/api/getting-started/overview'>API overview</Link>.
    </>
  ),
  bullets: [
    'One incognito browser context per request: created, used, destroyed',
    'No cookies, storage, or session state shared between calls',
    'SSRF gate: private, loopback, and link-local URLs never navigate',
    'EFORBIDDENURL fails closed before any navigation',
    'Typed MicrolinkError with code, statusCode, and description'
  ]
}

export const TOC = [
  { id: 'overview', label: 'Overview' },
  { id: 'examples', label: 'Examples' },
  { id: 'related', label: 'Related features' },
  { id: 'faq', label: 'FAQ' }
]

export const EXAMPLES = {
  title: 'Isolation you do not configure.',
  panels: [
    {
      id: 'ssrf',
      title: 'SSRF is refused',
      description: 'A link-local metadata URL rejects before navigation.',
      snippet: sdkExample(`await microlink.metadata(
  'http://169.254.169.254'
)
// → MicrolinkError { code: 'EFORBIDDENURL' }`)
    },
    {
      id: 'catch-error',
      title: 'Catch MicrolinkError',
      description: 'Branch on code when a target is blocked or invalid.',
      snippet: `import createClient, { MicrolinkError } from 'microlink.io'

const microlink = createClient({
  apiKey: process.env.MICROLINK_API_KEY
})

microlink.screenshot(url).catch(error => {
  if (error instanceof MicrolinkError) {
    console.error(error.code, error.description)
  }
})`
    },
    {
      id: 'isolation',
      title: 'Nothing shared between calls',
      description: 'Two requests, two browser contexts. Cookies never cross.',
      snippet: sdkExample(`await microlink.metadata('https://a.example')
await microlink.metadata('https://b.example')
// → separate browser contexts, nothing shared`)
    },
    {
      id: 'user-urls',
      title: 'Safe with user-supplied URLs',
      description: 'Preview links from users without exposing internal hosts.',
      snippet: sdkExample(`async function preview (userUrl) {
  try {
    return await microlink.metadata(userUrl)
  } catch (error) {
    if (error.code === 'EFORBIDDENURL') {
      return { blocked: true }
    }
    throw error
  }
}`)
    },
    {
      id: 'compose',
      title: 'Same isolation with request options',
      description: 'proxy, headers, and ttl still run inside the sandbox.',
      snippet: sdkExample(`const md = await microlink.markdown(url, {
  proxy: { location: 'fr' },
  cacheKey: userCacheKey(userId),
  headers: { 'x-api-header-cookie': 'session=…' },
  ttl: '1h'
})
// → still isolated; still SSRF-checked`)
    }
  ]
}

export const RELATED = {
  relatedSlugs: ['headers', 'proxy', 'antibot', 'ttl'],
  title: 'Compose without leaving the sandbox.'
}

export const FAQ_ITEMS = faqFromItems([
  {
    question: 'What does “isolated browser context per request” mean?',
    text: 'Every call that renders gets its own incognito browser context, created for the call and destroyed when the response is sent. No cookies, storage, or browser state are shared between calls. Responses are cached by URL, so add a cacheKey that is hard to guess when a request forwards a cookie or a token.',
    answer: (
      <>
        Every call that renders gets its own incognito browser context, created
        for the call and destroyed when the response is sent. No cookies,
        storage, or browser state are shared between calls. Responses are cached
        by URL, so{' '}
        <Link href='/docs/guides/common/private-pages#give-each-user-a-separate-cache-entry'>
          add a cacheKey that is hard to guess
        </Link>{' '}
        when a request forwards a cookie or a token.
      </>
    )
  },
  {
    question: 'How does Microlink prevent SSRF?',
    text: 'Before any navigation, the target URL is validated. Requests to private, loopback, or link-local addresses (like 127.0.0.1, 10.0.0.0/8, or 169.254.169.254) are rejected with EFORBIDDENURL, so a target can never reach your internal network.'
  },
  {
    question: 'What is EFORBIDDENURL?',
    text: 'The error code returned when a URL is not allowed to navigate, typically because it resolves to a private or link-local address. Rejection happens before the browser starts, so the unsafe request never runs.'
  },
  {
    question: 'How do I handle EFORBIDDENURL in code?',
    text: 'API errors reject with a MicrolinkError carrying code, statusCode, and a human-readable description. Import it from microlink.io and branch on error.code to handle EFORBIDDENURL and other cases explicitly.'
  },
  {
    question: 'Do these guarantees apply on the free plan?',
    text: 'Yes. Per-request isolation and SSRF protection apply to every request on every plan, with no configuration required. They hold the same when you add proxy, headers, or ttl with any API key.',
    answer: (
      <div>
        Yes. Per-request isolation and SSRF protection apply to every request on
        every plan, with no configuration required. They hold the same when you
        add <ProxyHeadersTtlLinks ttlLabel='ttl' /> with any API key.
      </div>
    )
  }
])
