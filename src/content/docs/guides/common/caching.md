---
title: 'Common patterns: Caching patterns'
description: 'Control cache TTL, serve stale responses while revalidating, bypass cache on demand, and verify caching behavior through response headers.'
---

import { PLANS } from 'helpers/pro-plans'

import {
  FREE_PLAN_MAX_TTL_DAYS,
  CACHE_TTL_MAX,
  CACHE_TTL_RANGE
} from 'helpers/plan-timeouts'

import { Figcaption } from 'components/markdown/Figcaption'
import { MultiCodeEditorInteractive } from 'components/markdown/MultiCodeEditorInteractive'
import { Link } from 'components/elements/Link'
import ProBadge from 'components/patterns/ProBadge/ProBadge'

These caching patterns apply to every Microlink workflow: screenshots, PDFs, data extraction, metadata, and insights. Each guide's own caching page covers the workflow-specific speedups; this page covers the shared cache controls.

## How caching works

Every Microlink response is cached for **24 hours** by default. The cache is two-layered:

1. **Unified cache**: the first request creates a shared copy (`x-cache-status: MISS`). Subsequent requests serve that copy (`HIT`).
2. **Edge node cache**: after the unified cache is warm, responses are also served from the nearest CloudFlare edge node.

See the <Link href='/docs/api/basics/cache' children='cache docs' /> for the full architecture.

## Cache TTL <ProBadge />

Use `ttl` to control how long a response stays valid before expiring:

<MultiCodeEditorInteractive height={210} mqlCode={{ url: 'https://microlink.io', ttl: '1d', apiKey: 'YOUR_API_TOKEN' }} />

<Figcaption>After the TTL expires, the next request generates a fresh response.</Figcaption>

The value goes from {CACHE_TTL_RANGE}, depending on your [plan](/docs/api/parameters/ttl#plan-limits). A longer value is refused, and a `staleTtl` counts towards the same maximum. It accepts milliseconds or humanized strings:

```bash
ttl=90s        # 90 seconds
ttl=1h         # 1 hour
ttl=1d         # 1 day (24 hours)
ttl=7d         # 7 days
ttl=min        # alias for 1 minute
ttl=max        # alias for your plan's maximum
```

Choose your TTL based on how often the target content changes:

| Content type | Recommended TTL |
|--------------|-----------------|
| Rapidly changing (dashboards, feeds) | `'1h'` or less |
| Moderate changes (blogs, docs, marketing pages) | `'1d'` to `'7d'` |
| Rarely changing (static docs, stable references) | `'max'` (your plan's maximum) |

The TTL is reflected in the `x-cache-ttl` response header. See the <Link href='/docs/api/parameters/ttl' children='ttl reference' /> for all supported formats.

## Stale-while-revalidate <ProBadge />

The `staleTtl` parameter serves the cached response immediately while refreshing it in the background:

<MultiCodeEditorInteractive height={210} mqlCode={{ url: 'https://microlink.io', ttl: '1d', staleTtl: '1h', apiKey: 'YOUR_API_TOKEN' }} />

<Figcaption>With <code>staleTtl: '1h'</code>, a request in the last hour of the ttl gets the cached copy instantly and starts a background refresh.</Figcaption>

This is the recommended production pattern. A URL requested inside that window is refreshed before it expires, so your users get an instant response and the content stays reasonably fresh. Once the ttl runs out the cached copy is gone and the next request renders a fresh one. The `staleTtl` value cannot exceed the `ttl` value, and the two added together cannot exceed your plan's maximum `ttl`.

| Pattern | Behavior |
|---------|----------|
| `staleTtl: '1h'` | Serve cache in the last hour of the ttl while it refreshes in the background |
| `staleTtl: '12h'` | With `ttl: '1d'`, serve cache in the last 12 hours of the day while it refreshes in the background |
| `staleTtl: false` | Disabled (default): no stale serving |

See the <Link href='/docs/api/parameters/staleTtl' children='staleTtl reference' /> for all supported formats.

## Separate cache entries <ProBadge />

By default, the cache key is derived from the target URL and all recognized query parameters, so identical requests share one cached copy. Use `cacheKey` to append a custom identifier and split that copy into independent entries:

<MultiCodeEditorInteractive height={210} mqlCode={{ url: 'https://microlink.io', screenshot: true, cacheKey: 'variant-a' }} />

<Figcaption>Two requests with the same parameters but different <code>cacheKey</code> values produce separate cache entries.</Figcaption>

```bash
# Two separate cache entries despite identical parameters
https://pro.microlink.io?url=https://example.com&screenshot=true&cacheKey=variant-a
https://pro.microlink.io?url=https://example.com&screenshot=true&cacheKey=variant-b
```

This is useful when you need distinct cached copies of the same request, for example A/B testing screenshots, serving different audiences from the same URL, or namespacing cache entries per tenant.

When the request forwards a cookie or a token, the value must also be hard to guess. See how to <Link href='/docs/guides/common/private-pages#give-each-user-a-separate-cache-entry' children='give each user a separate cache entry' />.

See the <Link href='/docs/api/parameters/cacheKey' children='cacheKey reference' /> for the full definition.

## Bypassing the cache

Use `force: true` to skip the cache entirely and get a fresh response:

<MultiCodeEditorInteractive height={210} mqlCode={{ url: 'https://microlink.io', force: true }} />

<Figcaption>The response header <code>x-cache-status</code> will be <code>BYPASS</code>. Use sparingly: this always triggers a fresh request.</Figcaption>

## Verify caching behavior

Check these response headers to confirm the request behaved as expected:

| Header | What it tells you |
|--------|-------------------|
| `x-cache-status` | `HIT` (served from cache), `STALE` (served from cache, refreshing in the background), `MISS` (fresh), or `BYPASS` (forced) |
| `x-cache-ttl` | The effective cache lifetime in milliseconds |
| `cf-cache-status` | CloudFlare edge cache status |
| `x-response-time` | Total request duration; fast times usually indicate a cache hit |

## See also

- <Link href='/use-cases/website-to-markdown/bulk-conversion' children='Bulk Markdown conversion with caching' />: ttl and staleTtl for crawl-scale re-indexing.
