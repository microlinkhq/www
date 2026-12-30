---
title: 'Common patterns: Proxy'
description: 'Bypass IP blocking, CAPTCHAs, antibot protection, and regional restrictions using automatic or custom proxy rotation. Applies to every Microlink workflow.'
---

import { Figcaption } from 'components/markdown/Figcaption'
import { MultiCodeEditorInteractive } from 'components/markdown/MultiCodeEditorInteractive'
import { Link } from 'components/elements/Link'
import ProBadge from 'components/patterns/ProBadge/ProBadge'

These proxy patterns apply to every Microlink workflow: screenshots, PDFs, data extraction, metadata, and insights. Use them whenever a target site blocks headless browsers, enforces rate limits on a specific IP, or geofences content by region.

## When you need a proxy

Not every site needs one. Use a proxy when you encounter:

| Signal | What is happening |
|--------|------------------|
| `EPROXYNEEDED` error code | The API detected blocking and the request cannot succeed without a proxy |
| Empty or partial results on a known-good URL | The target is returning a CAPTCHA or an antibot challenge page |
| Works locally but not via the API | Your origin IP is blocked or throttled by the target |
| Content differs by region | The target serves different content based on geographic IP |

## Automatic proxy <ProBadge />

Every API key, the free one included, comes with **[automatic proxy resolution](/features/proxy)**. You do not need to supply a proxy URL. When Microlink detects an antibot block on a page's HTML, it can retry the request through proxy tiers automatically. This covers metadata, Markdown, text, HTML and data extraction. With an API key, a screenshot or PDF blocked by a bot wall is retried from the HTML that got through. If that fails too, the request returns [EPROXYNEEDED](/docs/api/basics/error-codes#eproxyneeded). Set [proxy.location](/docs/api/parameters/proxy/location) or [proxy.url](/docs/api/parameters/proxy/url) to route the whole capture through a proxy.

Microlink chooses proxy tiers based on the domain or the type of block. Read more about [antibot detection](/blog/antibot-detection-at-scale). Some sites may still block it. We test against the [Top 500](/blog/microlink-proxy-how-it-works) most popular websites worldwide.

Check the `x-fetch-mode` response header to see how the HTML was fetched. A value ending in `-proxy` means the HTML fetch used a proxy. The header doesn't show how a screenshot or PDF was routed:

```bash
x-fetch-mode: prerender-proxy
```

## Bring your own proxy <ProBadge />

If you have a dedicated proxy service (for example a residential proxy with a specific country IP), pass it as <Link href='/docs/api/parameters/proxy/url' children='proxy.url' />:

<MultiCodeEditorInteractive height={210} mqlCode={{
  url: 'https://geolocation.microlink.io',
  proxy: { url: 'https://myproxy:603f60f5@superproxy.cool:8001' },
  apiKey: 'YOUR_API_TOKEN'
}} />

<Figcaption>An <code>x-fetch-mode</code> value ending in <code>-proxy</code> means the HTML fetch used a proxy.</Figcaption>

The proxy URL must be a valid [WHATWG URL](https://nodejs.org/api/url.html#url_the_whatwg_url_api). A bare `proxy` string is still accepted and treated as `proxy.url`. The supported format is:

```text
https://username:password@hostname:port
```

All sub-requests made while resolving the target URL (redirects, assets, dynamic fetches) go through the same proxy server.

## Verify proxy is active

Check these response headers to confirm a proxy was used:

| Header | Expected value |
|--------|---------------|
| `x-fetch-mode` | A value ending in `-proxy` (e.g. `prerender-proxy`, `fetch-proxy`) means the HTML fetch used a proxy |
| `x-pricing-plan` | `pro`, which any request with an API key returns, the free one included |
| `x-cache-status` | `MISS` on a fresh uncached request |

A full response using a proxy looks like:

```bash{5}
HTTP/2 200
content-type: application/json; charset=utf-8
x-response-time: 1.7s
x-pricing-plan: pro
x-fetch-mode: prerender-proxy
x-cache-ttl: 86400000
x-request-id: iad:2eb66538-0a16-4c56-b613-511d99507c9f
x-cache-status: MISS
cache-control: public, must-revalidate, max-age=0
```

## Combine proxy with other parameters

Proxy works with every workflow parameter. Some useful combinations:

### Screenshot through a proxy

<MultiCodeEditorInteractive height={250} mqlCode={{
  url: 'https://microlink.io',
  screenshot: true,
  meta: false,
  proxy: { url: 'https://myproxy:603f60f5@superproxy.cool:8001' },
  apiKey: 'YOUR_API_TOKEN'
}} />

<Figcaption>Adding <code>meta: false</code> skips metadata extraction and focuses the request on the screenshot alone.</Figcaption>

### Data extraction through a proxy

<MultiCodeEditorInteractive height={270} mqlCode={{
  url: 'https://microlink.io',
  data: {
    title: { selector: 'h1', attr: 'text' }
  },
  proxy: { url: 'https://myproxy:603f60f5@superproxy.cool:8001' },
  meta: false,
  apiKey: 'YOUR_API_TOKEN'
}} />

<Figcaption>Pass custom extraction rules alongside a proxy when the target requires one to deliver content.</Figcaption>

### Proxy with retry for flaky targets

Some proxy endpoints are temporarily unreachable or the target site intermittently challenges requests. Combine `proxy` with `retry` to handle transient failures automatically:

<MultiCodeEditorInteractive height={250} mqlCode={{
  url: 'https://microlink.io',
  proxy: { url: 'https://myproxy:603f60f5@superproxy.cool:8001' },
  retry: 3,
  meta: false,
  apiKey: 'YOUR_API_TOKEN'
}} />

<Figcaption>Server-side retries with exponential backoff reduce failures from temporarily blocked or slow proxy connections.</Figcaption>

## Geolocation: Target region-specific content

A common use case is scraping a site that serves different content depending on the visitor's country. Pin Microlink's proxy to that country with <Link href='/docs/api/parameters/proxy/location' children='proxy.location' /> <ProBadge />:

<MultiCodeEditorInteractive height={210} mqlCode={{
  url: 'https://example.com/pricing',
  proxy: { location: 'fr' },
  meta: false,
  apiKey: 'YOUR_API_TOKEN'
}} />

<Figcaption>The request is resolved through a French IP. The default is <code>us</code>. See the <Link href='/docs/api/parameters/proxy/location' children='location' /> reference for every supported country code.</Figcaption>

Confirm the exit country before sending production requests:

<MultiCodeEditorInteractive height={210} mqlCode={{
  url: 'https://geolocation.microlink.io',
  proxy: { location: 'fr' },
  meta: false,
  apiKey: 'YOUR_API_TOKEN'
}} />

<Figcaption><code>geolocation.microlink.io</code> returns the origin IP and country seen by the server, useful to confirm the request is routing through the right region.</Figcaption>

<Link href='/docs/api/parameters/proxy/location' children='proxy.location' /> works only with a target URL on port 80 or 443. On any other port the automatic proxy doesn't run, and a request that sets `proxy.location` fails with <Link href='/docs/api/basics/error-codes#einvalquery' children='EINVALQUERY' />.

If you already pay for a country-specific proxy, you can still pass that URL as <Link href='/docs/api/parameters/proxy/url' children='proxy.url' /> instead, whatever the port of the target URL.

## Keep proxy credentials secure

Proxy URLs contain credentials. Treat them the same as API keys:

- **Never embed them in client-side code**, public HTML, or embed URLs.
- Pass them from environment variables in server-side code:

```js
import createClient from 'microlink.io'

const microlink = createClient({
  apiKey: process.env.MICROLINK_API_KEY
})

const { title, description } = await microlink.metadata('https://example.com', {
  proxy: { url: process.env.PROXY_URL }
})
```

- Use <Link href='https://github.com/microlinkhq/proxy' children='@microlink/proxy' /> or <Link href='https://github.com/microlinkhq/edge-proxy' children='@microlink/edge-proxy' /> to keep your API key and proxy URL server-side when calling Microlink from a frontend.

## Error codes

| Error | Cause | Fix |
|-------|-------|-----|
| `EPROXYNEEDED` | Without an API key: an antibot block on a page's HTML, or a request for the video or audio of a blocked YouTube or Instagram page, the video of a TikTok video, or a YouTube transcript. With one: Microlink's proxies could not get past the block either | Send an API key, the free one included, so Microlink can go through the proxy. If you already send one, try again later |
| `EPROXY` | `proxy` parameter used without an API key | Send an API key, the free one included |
| `EINVALPROXY` | `proxy.url` cannot be parsed as a URL | Follow the <Link href='/docs/api/parameters/proxy/url' children='proxy.url format' /> |
| `EFORBIDDENURL` | The `proxy.url` host is a private or localhost address, or resolves to one. A forbidden target `url` answers the same code | Use a publicly reachable proxy |
| `EAUTH` | API key missing or invalid | Check your `x-api-key` header |
| `EPRO` | Sent `x-api-key` to `api.microlink.io` | Use `pro.microlink.io` instead |

See the full <Link href='/docs/api/basics/error-codes' children='error codes reference' /> and the <Link href='/docs/api/parameters/proxy' children='proxy parameter reference' /> for all supported values.

## See also

- <Link href='/docs/guides/common/private-pages' children='Private pages' />: forward cookies, authorization headers, and other credentials to target pages.
- <Link href='/docs/guides/common/troubleshooting' children='Troubleshooting' />: fix timeouts, blocked sites, and auth errors across all workflows.
- <Link href='/docs/guides/common/production-patterns' children='Production patterns' />: endpoint selection, retries, rate limits, and credential safety.
- <Link href='/use-cases/website-screenshot/proxy-geolocation' children='Screenshot a site from a specific country' />: proxy.location in practice.
- <Link href='/use-cases/website-to-markdown/blocked-sites' children='Markdown from bot-protected pages' />: the proxy applied to conversions.
- <Link href='/use-cases/website-metadata/blocked-sites' children='Link previews for bot-protected sites' />: the proxy applied to metadata.
- <Link href='/use-cases/website-metadata/localized-metadata' children='Region-specific metadata' />: proxy.location plus Accept-Language.
