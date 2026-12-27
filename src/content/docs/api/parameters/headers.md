---
title: 'headers'
description: 'Configure custom HTTP headers to be sent with your requests to the target URL. This feature needs an API key and allows for emulating specific browsers.'
isPro: true
---

import { MultiCodeEditorInteractive } from 'components/markdown/MultiCodeEditorInteractive'
import { Type } from 'components/markdown/Type'

Type: <Type children='<object>'/>

It sets any HTTP header that will be passed along over the [url](/docs/api/parameters/url).

<MultiCodeEditorInteractive mqlCode={{
    url: 'https://news.ycombinator.com',
    headers: {
    'user-agent': 'googlebot',
    'accept-language': 'en-US'
  }
  }} />

Passing headers must the way to authenticate a non-public target URL, providing the necessary headers to make it reachable for Microlink API.

One consideration to keep in mind is that values provided will be passed as query parameters, meaning anyone can see them since they are public.

In case you are treating with sensible headers (e.g., [authorization](https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers/Authorization) or [cookie](https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers/Cookie)) you can pass them as part of the request headers rather than query parameters.

For doing that, pass the header with `x-api-header-*` key prefix:

```bash
curl -G https://pro.microlink.io \
  -d url=https://httpbin.org/basic-auth/admin/admin \
  -d screenshot=true \
  -d cacheKey=YOUR_RANDOM_VALUE \
  -H "x-api-key: $MICROLINK_API_KEY" \
  -H 'x-api-header-authorization: Basic YWRtaW46YWRtaW4='
```

That keeps the credential out of the URL. It does not make the response private: responses are [cached by URL](/docs/api/basics/cache), and `x-api-header-*` values are not part of it, so anyone who requests the same URL can get the cached copy.

Add a [cacheKey](/docs/api/parameters/cacheKey) that is hard to guess to [give each user a separate cache entry](/docs/guides/common/private-pages#give-each-user-a-separate-cache-entry).

When the browser renders the page, the images, scripts and API calls it makes to any other origin, its own subdomains included, do not get `authorization` or custom headers such as `x-session-token`. A forwarded `cookie` stays on the host of the `url`. Headers such as `accept-language`, `user-agent` and `referer` go with every request, but a header of your own does not, even when it holds no secret.
