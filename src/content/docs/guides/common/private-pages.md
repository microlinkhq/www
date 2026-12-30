---
title: 'Common patterns: Private pages'
description: 'Access authenticated, session-based, or header-dependent pages safely. Choose between public headers and secret forwarding, keep each user in a separate cache entry, and use the right endpoint.'
---

import { Figcaption } from 'components/markdown/Figcaption'
import { MultiCodeEditorInteractive } from 'components/markdown/MultiCodeEditorInteractive'
import { Link } from 'components/elements/Link'
import ProBadge from 'components/patterns/ProBadge/ProBadge'

These authentication patterns apply to every Microlink workflow: screenshots, PDFs, data extraction, metadata, and insights. Each guide's own private pages section covers workflow-specific examples; this page covers the shared patterns.

## Choose the right header path <ProBadge />

| Situation | Use | Why |
|-----------|-----|-----|
| Language, user-agent, or other non-sensitive values | `headers` parameter | Fine when the value is safe to expose in the URL |
| Cookies, bearer tokens, or secrets | `x-api-header-*` request headers | Keeps credentials out of the public query string |

The `headers` parameter needs an API key, the free one included. `x-api-header-*` request headers are forwarded on every plan.

## Non-sensitive headers <ProBadge />

Use `headers` when the value is safe to appear in the URL:

<MultiCodeEditorInteractive height={220} mqlCode={{
  url: 'https://example.com',
  headers: {
    'Accept-Language': 'es-ES'
  },
  apiKey: 'YOUR_API_TOKEN'
}} />

<Figcaption>Good for locale and request shaping. Avoid putting cookies or authorization tokens here because query parameters are public.</Figcaption>

## Sensitive headers and cookies <ProBadge />

For cookies, authorization tokens, or any other secret, pass the value as an HTTP header on the Microlink request itself using the `x-api-header-*` prefix:

```bash
curl -G https://pro.microlink.io \
  -d url=https://example.com/dashboard \
  -d cacheKey=YOUR_RANDOM_VALUE \
  -H "x-api-key: $MICROLINK_API_KEY" \
  -H 'x-api-header-cookie: session=abc123' \
  -H 'x-api-header-authorization: Bearer YOUR_BEARER_TOKEN'
```

Microlink strips the `x-api-header-` prefix and forwards the original header to the target page. Any header can be forwarded this way:

- `x-api-header-cookie`
- `x-api-header-authorization`
- `x-api-header-x-my-custom-header`

When the browser renders the page, its requests to any other origin do not get `authorization` or custom headers. If the page at `app.example.com` reads its data from `api.example.com`, that request does not carry them. A forwarded cookie stays on the host of the `url` too. To read that data, request the `api.example.com` URL itself.

## Give each user a separate cache entry <ProBadge />

Every response is <Link href='/docs/api/basics/cache' children='cached by URL' /> and shared with anyone who requests that same URL. Forwarded `x-api-header-*` values are not part of the URL, so two users requesting `https://example.com/dashboard` with different cookies can get the same cached response.

Add a <Link href='/docs/api/parameters/cacheKey' children='cacheKey' /> per user to keep their responses apart. It must be hard to guess, because anyone who sends the same URL and `cacheKey` gets the same copy. A user id or an email is not enough. Derive the value from the user id and a secret that only your server knows:

```js
import { createHmac } from 'node:crypto'

const userCacheKey = userId =>
  createHmac('sha256', process.env.CACHE_KEY_SECRET)
    .update(userId.toString())
    .digest('hex')
```

The same user always gets the same value, so repeat requests are still served from cache.

- `cacheKey` needs an API key, the free one included. Without a key there is no `cacheKey`, so don't forward cookies or tokens.
- `cacheKey` travels in the URL. Keep the full request URL on your server.
- Screenshots and PDFs are stored at a public URL. Anyone with the link can open it, so share it only with the user it belongs to.

## Use the SDK from the server

Keep credentials in the `headers` option. The SDK sends them as real HTTP request headers, never in the URL:

```js
import createClient from 'microlink.io'

const microlink = createClient({
  apiKey: process.env.MICROLINK_API_KEY
})

const { title, description } = await microlink.metadata('https://example.com/dashboard', {
  cacheKey: userCacheKey(userId),
  headers: {
    'x-api-header-accept-language': 'es-ES',
    'x-api-header-cookie': `session=${process.env.SESSION_COOKIE}`
  }
})
```

See the <Link href='/docs/sdk/getting-started/options' children='SDK options' /> for more on `headers`.

## Use the correct endpoint

- `https://api.microlink.io`: unauthenticated, free-tier requests.
- `https://pro.microlink.io`: authenticated requests with `x-api-key`.

If you send `x-api-key` to the free endpoint, the request fails with `EPRO`. See the <Link href='/docs/api/basics/endpoint' children='endpoint docs' /> and <Link href='/docs/api/basics/authentication' children='authentication docs' />.

## Keep credentials out of the browser

Do not expose API keys, cookies, or authorization headers in client-side code or public embed URLs.

- Keep authenticated requests on your backend whenever possible.
- Use <Link href='https://github.com/microlinkhq/proxy' children='@microlink/proxy' /> for self-hosted protection.
- Use <Link href='https://github.com/microlinkhq/edge-proxy' children='@microlink/edge-proxy' /> for edge-deployed protection.

This is especially important when you use `embed` in public markup, because the full URL can end up in HTML source, logs, or browser devtools.

## Proxy for blocked or geofenced sites <ProBadge />

When the target site blocks headless browsers, geofences content, or triggers antibot protection, use `proxy`:

<MultiCodeEditorInteractive height={210} mqlCode={{
  url: 'https://example.com',
  proxy: { url: 'https://myproxy:603f60f5@superproxy.cool:8001' },
  apiKey: 'YOUR_API_TOKEN'
}} />

<Figcaption>Use a proxy URL when the target site blocks automation, needs a specific region, or rate-limits your origin.</Figcaption>

Your own <Link href='/docs/api/parameters/proxy/url' children='proxy.url' /> is the only proxy that receives the cookies and tokens you forward. Microlink's proxies, `proxy.location` included, read the page without them, so the response can show the signed-out page.

If the API returns `EPROXYNEEDED` without an API key, send one, the free one included: Microlink can then read the page through its proxies. With a key, it means that they could not get past the wall either. See the <Link href='/docs/api/parameters/proxy' children='proxy reference' />.
