---
title: 'Common patterns: Troubleshooting'
description: 'Debug common issues across all Microlink workflows. Fix timeouts, blocked sites, auth errors, plan-related errors, and learn to read response headers for diagnosis.'
---

import {
  FREE_PLAN_REQUEST_TIMEOUT_SECONDS,
  PAID_REQUEST_TIMEOUT_SPAN
} from 'helpers/plan-timeouts'
import { Figcaption } from 'components/markdown/Figcaption'
import { MultiCodeEditorInteractive } from 'components/markdown/MultiCodeEditorInteractive'
import { Link } from 'components/elements/Link'
import ProBadge from 'components/patterns/ProBadge/ProBadge'

These troubleshooting patterns apply to every Microlink workflow. Each guide's own troubleshooting page covers workflow-specific issues (wrong screenshots, bad PDF layout, empty extraction fields, etc.); this page covers the problems that appear across all workflows.

## The request times out

If you hit `ETIMEOUT` or `EBRWSRTIMEOUT`, reduce the amount of work:

1. **Replace `waitForTimeout` with `waitForSelector`**: selector-based waits finish as soon as content appears.
2. **Set `meta: false`** when you do not need normalized metadata.
3. **Use `prerender: false`** when the page already ships the content in HTML.
4. **Disable `javascript`** when the page does not need client-side execution.
5. **Remove unnecessary `scripts`, `modules`, or `function` work**.
6. **Only then increase `retry`**:

<MultiCodeEditorInteractive height={210} mqlCode={{ url: 'https://example.com', meta: false, retry: 3 }} />

<Figcaption>The default timeout is already your plan's maximum ({FREE_PLAN_REQUEST_TIMEOUT_SECONDS}s free, {PAID_REQUEST_TIMEOUT_SPAN}s on paid plans); raising it is not possible, lowering it fails faster.</Figcaption>

## The URL does not respond

When `EUNREACHABLE` says the URL did not respond, the target sent no response within the time Microlink waited for it, and the message says how long that was. Check that the URL loads from another network. If it does, the site is most likely slow or throttling traffic for a while: wait the seconds in the `Retry-After` header before asking again, instead of retrying right away.

When the message says the URL answered a status with a response the browser cannot show, the site did respond, with an error status and a body the browser cannot display instead of a page. Retrying does not help: check the URL.

## The site blocks the browser <ProBadge />

Some sites block headless browsers, require a region-specific IP, or trigger [antibot protection](/features/antibot). In those cases, use `proxy`:

<MultiCodeEditorInteractive height={210} mqlCode={{ url: 'https://example.com', meta: false, proxy: { url: 'https://myproxy:603f60f5@superproxy.cool:8001' }, apiKey: 'YOUR_API_TOKEN' }} />

<Figcaption>Use a proxy URL when the target site blocks headless traffic, geofences content, or rate-limits your origin.</Figcaption>

If the API returns `EPROXYNEEDED` without an API key, send one, the free one included: Microlink can then read the page through its proxies. With a key, it means that they could not get past the wall either.

## Auth and plan errors

These errors point directly to setup issues and apply to all workflows:

| Error code | Cause | Fix |
|------------|-------|-----|
| `EAUTH` | API key missing or invalid | Check your `x-api-key` header |
| `EPRO` | Sent `x-api-key` to `api.microlink.io` | Use `pro.microlink.io` instead |
| `EHEADERS` | `headers` used without an API key | Send an API key, the free one included |
| `EPROXY` | `proxy` used without an API key | Send an API key, the free one included |
| `EFILENAME` | `filename` used without an API key | Send an API key, the free one included |
| `EFUNCTION` | `function` used without an API key | Send an API key, the free one included |
| `EEVALUATE` | `evaluate` in a `data` rule used without an API key | Send an API key, the free one included |
| `ETYPE` | A function as the `type` of a `data` rule used without an API key | Send an API key, the free one included |
| `EDEDUPE` | `dedupe` in a `data` rule used without an API key | Send an API key, the free one included |
| `ESCRIPTS` | `scripts` used without an API key | Send an API key, the free one included |
| `EMODULES` | `modules` used without an API key | Send an API key, the free one included |
| `ENETWORK` | `network` used without an API key | Send an API key, the free one included |
| `EPROMPT` | `prompt` used without a paid plan | Send the API key of a [paid plan](/pricing) |
| `ETTL` | `ttl` used without an API key | Send an API key, the free one included |
| `ESTTL` | `staleTtl` used without an API key | Send an API key, the free one included |
| `ERATE` | Rate limit reached | Wait for reset or upgrade |
| `ECONCURRENCY` | Too many requests in flight | Wait a second and retry |
| `EINVALURL` | URL format is invalid | Check protocol and hostname |
| `EFORBIDDENURL` | `url` or `proxy.url` resolves to a forbidden IP | Use a publicly reachable host |
| `EMAXREDIRECTS` | More than 10 redirects | Provide the final destination URL |

See the full <Link href='/docs/api/basics/error-codes' children='error codes reference' /> for every error.

## Useful headers while debugging

Open the response headers view in the interactive editor and look for:

| Header | What it tells you |
|--------|-------------------|
| `x-cache-status` | `MISS` (fresh), `HIT` (cached), `STALE` (cached, refreshing in the background), or `BYPASS` (forced) |
| `x-cache-ttl` | Effective cache lifetime in milliseconds |
| `x-fetch-mode` | `fetch`, `prerender`, either one ending in `-proxy`, or `skipped` when no HTML was fetched |
| `x-fetch-time` | Time spent fetching and rendering |
| `x-pricing-plan` | `pro` for any request with an API key (free key included), `free` without one |
| `x-response-time` | Total request duration |

These headers usually tell you whether the problem is timing, auth, caching, or target-site protection.
