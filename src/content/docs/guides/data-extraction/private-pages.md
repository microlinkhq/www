---
title: 'Data extraction: Private pages'
description: 'Extract data from authenticated, session-based, or header-dependent pages safely.'
---

import { Figcaption } from 'components/markdown/Figcaption'
import { MultiCodeEditorInteractive } from 'components/markdown/MultiCodeEditorInteractive'
import { Link } from 'components/elements/Link'
import ProBadge from 'components/patterns/ProBadge/ProBadge'

If the target page changes based on cookies, authorization, locale, or geolocation, the extraction rules are only half the problem. You also need the request to reach the right page variant. The general patterns for headers, secrets, endpoint selection, and proxy are covered in <Link href='/docs/guides/common/private-pages' children='private pages patterns' />.

This page shows the data-extraction-specific setup.

## Extraction with non-sensitive headers <ProBadge />

<MultiCodeEditorInteractive
  height={250}
  mqlCode={{
    url: 'https://example.com',
    data: {
      title: {
        selector: 'title',
        attr: 'text'
      }
    },
    meta: false,
    headers: {
      'accept-language': 'en-US'
    },
    apiKey: 'YOUR_API_TOKEN'
  }}
/>

<Figcaption>Use <code>headers</code> for public request shaping. For cookies or authorization tokens, use the <code>x-api-header-*</code> pattern described in <Link href='/docs/guides/common/private-pages' children='private pages patterns' />.</Figcaption>

## Extraction with sensitive credentials

Use `x-api-header-*` to forward secrets without exposing them in the URL:

```bash
curl -G https://pro.microlink.io \
  -d url=https://example.com/private \
  -d data.title.selector=h1 \
  -d data.title.attr=text \
  -d meta=false \
  -d cacheKey=YOUR_RANDOM_VALUE \
  -H "x-api-key: $MICROLINK_API_KEY" \
  -H 'x-api-header-cookie: session=YOUR_SESSION_COOKIE'
```

The response is cached by URL, and the forwarded cookie is not part of it. Use a `cacheKey` that is hard to guess to <Link href='/docs/guides/common/private-pages#give-each-user-a-separate-cache-entry' children='give each user a separate cache entry' />.

## When private extraction still fails

If the page needs a login **and** is geofenced or behind a bot wall, set your own <Link href='/docs/api/parameters/proxy/url' children='proxy.url' /> <ProBadge />. It is the only proxy that receives the cookies and tokens you forward. Microlink's proxies, `proxy.location` included, read the page without them, so the rules can run on the signed-out page. A geofenced page with no login only needs <Link href='/docs/api/parameters/proxy/location' children='proxy.location' />.

For other errors, continue with [troubleshooting](/docs/guides/data-extraction/troubleshooting).

## Next step

If extraction still fails after the auth setup is correct, continue with [troubleshooting](/docs/guides/data-extraction/troubleshooting).
