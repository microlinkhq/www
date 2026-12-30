---
title: 'Screenshot: Private pages'
description: 'Capture screenshots of pages behind logins, sessions, or header-based personalization safely.'
---

import { Figcaption } from 'components/markdown/Figcaption'
import { MultiCodeEditorInteractive } from 'components/markdown/MultiCodeEditorInteractive'
import { Link } from 'components/elements/Link'
import ProBadge from 'components/patterns/ProBadge/ProBadge'

Capturing a private dashboard, localized experience, or staged environment requires the right auth setup. The general patterns for headers, secrets, endpoint selection, and proxy are covered in <Link href='/docs/guides/common/private-pages' children='private pages patterns' />.

This page shows the screenshot-specific setup.

## Screenshot with non-sensitive headers <ProBadge />

<MultiCodeEditorInteractive height={240} mqlCode={{
  url: 'https://example.com',
  screenshot: true,
  meta: false,
  headers: {
    'Accept-Language': 'es-ES'
  },
  apiKey: 'YOUR_API_TOKEN'
}} />

<Figcaption>Good for locale and request shaping. For cookies or authorization tokens, use the <code>x-api-header-*</code> pattern described in <Link href='/docs/guides/common/private-pages' children='private pages patterns' />.</Figcaption>

## Screenshot with sensitive credentials

Use `x-api-header-*` to forward secrets without exposing them in the URL:

```bash
curl -G https://pro.microlink.io \
  -d url=https://example.com/dashboard \
  -d screenshot=true \
  -d meta=false \
  -d cacheKey=YOUR_RANDOM_VALUE \
  -H "x-api-key: $MICROLINK_API_KEY" \
  -H 'x-api-header-cookie: session=abc123'
```

The response is cached by URL, and the forwarded cookie is not part of it. Use a `cacheKey` that is hard to guess to <Link href='/docs/guides/common/private-pages#give-each-user-a-separate-cache-entry' children='give each user a separate cache entry' />.

The file is stored at a public URL, so share the link only with the user it belongs to.

## When private screenshots still fail

If the page needs a login **and** is geofenced or behind a bot wall, set your own <Link href='/docs/api/parameters/proxy/url' children='proxy.url' /> <ProBadge />. It is the only proxy that receives the cookies and tokens you forward. Microlink's proxies, `proxy.location` included, read the page without them, so the screenshot can show the signed-out page.

For other errors, continue with [troubleshooting](/docs/guides/screenshot/troubleshooting).

## Next step

Learn how to debug timing issues, blocked sites, and common screenshot errors in [troubleshooting](/docs/guides/screenshot/troubleshooting).

## See also

- <Link href='/use-cases/website-screenshot/behind-login' children='Screenshots behind a login' />: forward session cookies safely.
