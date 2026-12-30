---
title: 'Embed: Private pages and proxy'
description: 'Embed authenticated dashboards, geofenced content, and pages blocked by antibot systems. Forward credentials safely, route through proxies, and keep secrets out of public embed URLs.'
---

import { Figcaption } from 'components/markdown/Figcaption'
import { MultiCodeEditorInteractive } from 'components/markdown/MultiCodeEditorInteractive'
import { Link } from 'components/elements/Link'
import ProBadge from 'components/patterns/ProBadge/ProBadge'

Most embeds are for public pages. The hard cases are private dashboards, region-locked products, and sites that block headless browsers. The `headers` and `proxy` parameters need an API key, the free one included. Use `x-api-header-*` only from your server to forward credentials. Take extra care because embed URLs are public by nature.

The shared patterns live in <Link href='/docs/guides/common/private-pages' children='private pages patterns' /> and <Link href='/docs/guides/common/proxy' children='proxy patterns' />. This page covers the embed-specific setup.

## The embed URL is public

Whatever you put in an embed URL ends up in HTML, browser devtools, server logs, social previews, and downstream caches. That changes the threat model:

| Approach | Safe in public embed URLs? |
|----------|---------------------------|
| `headers={ 'accept-language': 'es-ES' }` (locale-only) | Yes: value is non-sensitive |
| `headers={ 'cookie': '...' }` (sensitive) | **No**: exposes credentials |
| `x-api-header-cookie: ...` request header | Yes: sent server-to-server, never in the embed URL |
| `proxy=https://user:pass@...` query param | **No**: leaks proxy credentials |
| `proxy` set inside an SDK call from the server | Yes: never reaches the browser |

The rule: only **non-sensitive** values belong in the embed URL. Everything else stays server-side, behind a backend that proxies the call to Microlink.

## Embed an authenticated dashboard <ProBadge />

Use `x-api-header-*` to forward the cookie or bearer token without exposing it:

```bash
curl -G https://pro.microlink.io \
  -d url=https://app.example.com/dashboard \
  -d screenshot=true \
  -d embed=screenshot.url \
  -d meta=false \
  -d cacheKey=YOUR_RANDOM_VALUE \
  -H "x-api-key: $MICROLINK_API_KEY" \
  -H 'x-api-header-cookie: session=abc123'
```

The response is the screenshot bytes, usable as an `<img src>` in an internal portal or a logged-in user's email. The cookie never reaches the browser because the request lives on your backend.

The response is cached by URL, and the forwarded cookie is not part of it. Use a `cacheKey` that is hard to guess to <Link href='/docs/guides/common/private-pages#give-each-user-a-separate-cache-entry' children='give each user a separate cache entry' />.

For non-sensitive values like locale or accept-language, the URL-based `headers` parameter is fine:

<MultiCodeEditorInteractive height={240} mqlCode={{
  url: 'https://example.com/pricing',
  screenshot: true,
  meta: false,
  headers: {
    'Accept-Language': 'es-ES'
  },
  embed: 'screenshot.url',
  apiKey: 'YOUR_API_TOKEN'
}} />

<Figcaption>The locale-aware capture is rendered for an embedding without leaking secrets.</Figcaption>

## Front public embeds with a proxy server

When the embed URL must be visible (a public OG image, a marketing card) but the request needs a key or cookies, run your own proxy:

- <Link href='https://github.com/microlinkhq/proxy' children='@microlink/proxy' /> for self-hosted Node.js / Express.
- <Link href='https://github.com/microlinkhq/edge-proxy' children='@microlink/edge-proxy' /> for Cloudflare Workers and edge runtimes.

Your public URL becomes `https://my-app.example.com/og?slug=hello`. The proxy converts that to a Microlink call with the API key and any `x-api-header-*` it needs, then streams the response back. The browser never sees the credentials.

For the architecture in detail, see <Link href='/docs/guides/common/private-pages' children='private pages patterns' />.

## Embed sites blocked by antibot systems <ProBadge />

If the target page returns a CAPTCHA, an antibot challenge, or `EPROXYNEEDED`, you need a proxy.

Every API key, the free one included, comes with **automatic proxy resolution** when Microlink fetches a page's HTML. A screenshot or PDF blocked by a bot wall is retried from that HTML. To route the whole capture through a proxy, choose a country:

<MultiCodeEditorInteractive height={220} mqlCode={{
  url: 'https://difficult-target.example',
  screenshot: true,
  meta: false,
  embed: 'screenshot.url',
  proxy: { location: 'us' },
  apiKey: 'YOUR_API_TOKEN'
}} />

<Figcaption>The capture goes through a US proxy. Some sites may still block it. <code>x-fetch-mode</code> is <code>skipped</code> here because no HTML is fetched separately.</Figcaption>

You can also pass your own proxy URL when you have a residential or country-specific service:

```js
import createClient from 'microlink.io'

const microlink = createClient({
  apiKey: process.env.MICROLINK_API_KEY
})

const { url } = await microlink.screenshot('https://example.com/pricing', {
  proxy: process.env.PROXY_URL
})

return url // hand this to your embed renderer
```

Keep that call server-side. Never expose the `proxy=` param in a public embed URL.

For the full proxy reference (when, how, and how to verify), see <Link href='/docs/guides/common/proxy' children='proxy patterns' />.

## Geofenced content

A common embed use case: a product whose homepage shows different prices per country, and you want each region's preview cached separately. Combine `proxy` (for the IP region) with a content-hash cache buster (so each region cache is independent):

```js
async function regionalEmbed (region) {
  const proxy = PROXIES[region] // e.g. 'https://user:pass@us-proxy.example.com:8080'
  const { url } = await microlink.screenshot('https://example.com/pricing', { proxy })
  return url
}
```

Render the resulting URL into your `<meta property="og:image">` for that locale. Pair with `ttl: '1d'` and `staleTtl: '1h'` so each region's variant refreshes in the background before it expires. See <Link href='/docs/guides/common/proxy#geolocation-target-region-specific-content' children='geolocation patterns' />.

## When private embeds still fail

If `x-api-header-*` and `proxy` are both set and the embed still returns wrong content:

- Use your own <Link href='/docs/api/parameters/proxy/url' children='proxy.url' />. It is the only proxy that receives the cookies and tokens you forward. Microlink's proxies, `proxy.location` included, read the page without them, so the embed can show the signed-out page.
- Confirm the cookie / token has not expired. Authenticated previews are only as fresh as the credential.
- Check `x-fetch-mode`. A value ending in `-proxy` means the HTML fetch used a proxy. The header doesn't show how a screenshot was routed, and it is `skipped` when no HTML is fetched.
- Look for `EPROXYNEEDED` or `EAUTH` in the response body. See <Link href='/docs/api/basics/error-codes' children='error codes' />.

For the rest, continue to <Link href='/docs/guides/embed/troubleshooting' children='troubleshooting' />.

## Next step

For debugging missing iframes, broken images, and provider-specific quirks, see <Link href='/docs/guides/embed/troubleshooting' children='troubleshooting' />.
