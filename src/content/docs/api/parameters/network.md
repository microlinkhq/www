---
title: 'network'
description: 'Get the data a page loads in the background, usually clean JSON, by matching the URLs of its XHR and fetch responses.'
isPro: true
---

import { MultiCodeEditorInteractive } from 'components/markdown/MultiCodeEditorInteractive'
import { Type, TypeContainer } from 'components/markdown/Type'

Type: <TypeContainer><Type children='<string>'/> | <Type children='<string[]>'/></TypeContainer>

It returns the responses a page loads in the background while it opens the target [url](/docs/api/parameters/url).

Many pages arrive almost empty and then ask their own API for the content. That answer is usually clean JSON, so you can read it as it is instead of writing selectors for the HTML it turns into.

<MultiCodeEditorInteractive mqlCode={{
    apiKey: 'YOUR_API_TOKEN',
    url: 'https://quotes.toscrape.com/scroll',
    network: 'https://quotes.toscrape.com/api/*',
    meta: false
  }} />

It needs an [API key](/docs/api/basics/authentication), and the free one works. Without one, the request fails with [ENETWORK](/docs/api/basics/error-codes#enetwork) before anything runs.

To find the URL to match, follow the [page API guide](/docs/guides/data-extraction/page-api).

## The response

`data.network` is a list with one item per matched response, in the order they arrived:

```json
{
  "status": "success",
  "data": {
    "url": "https://quotes.toscrape.com/scroll",
    "network": [
      {
        "url": "https://quotes.toscrape.com/api/quotes?page=1",
        "status": 200,
        "headers": {
          "content-encoding": "br",
          "content-type": "application/json",
          "date": "Sat, 26 Dec 2026 07:24:56 GMT",
          "strict-transport-security": "max-age=0; includeSubDomains; preload"
        },
        "body": {
          "has_next": true,
          "page": 1,
          "quotes": [
            {
              "author": {
                "goodreads_link": "/author/show/9810.Albert_Einstein",
                "name": "Albert Einstein",
                "slug": "Albert-Einstein"
              },
              "tags": ["change", "deep-thoughts", "thinking", "world"],
              "text": "“The world as we have created it is a process of our thinking. It cannot be changed without changing our thinking.”"
            }
            // … 9 more quotes
          ],
          "tag": null,
          "top_ten_tags": [
            ["love", 14]
            // … 9 more tags
          ]
        }
      }
    ]
  }
}
```

- `url`: the full URL of the response.
- `status`: its HTTP status code.
- `headers`: the response headers the site sent.
- `body`: an object or a list when the response is JSON, and text otherwise.
- `error`: why `body` is `null`, present only when the body could not be returned.

When nothing matches, `network` is an empty list (`[]`).

The `headers` are the site's own and can include `set-cookie` and tokens. Do not publish them.

## Patterns

A pattern is a full URL, protocol included, where `*` matches any text:

- `https://quotes.toscrape.com/api/*` matches every response under `/api/`.
- `https://quotes.toscrape.com/api/quotes?page=1` matches only that URL. A pattern without `*` has to match the whole URL, query string included.

Send from 1 to 10 patterns, each of at most 2,048 characters. A response is returned when it matches any of them:

<MultiCodeEditorInteractive mqlCode={{
    apiKey: 'YOUR_API_TOKEN',
    url: 'https://crates.io/crates/serde',
    network: [
      'https://crates.io/api/v1/crates/serde/*',
      'https://docs.rs/crate/*'
    ],
    meta: false
  }} />

In a raw URL, repeat the parameter:

```bash
curl -G https://pro.microlink.io \
  -H 'x-api-key: YOUR_API_TOKEN' \
  -d url=https://crates.io/crates/serde \
  -d 'network=https://crates.io/api/v1/crates/serde/*' \
  -d 'network=https://docs.rs/crate/*' \
  -d meta=false
```

Only `xhr` and `fetch` responses are read. The page itself never matches, nor do the scripts, styles, images and fonts its HTML asks for.

## Limits

One request returns:

- up to 100 responses, counted in the order they arrive.
- up to 20 responses with a body.
- up to 2 MiB in each body, and 8 MiB in all of them together.

Responses after the first 100 are not in the list. A response over a body limit is, with its `url`, `status` and `headers`. Its `body` is `null`, and `error` says which limit it passed:

```json
{
  "url": "https://cdn.jsdelivr.net/npm/typescript@5.4.5/lib/typescript.js",
  "status": 200,
  "headers": {
    "content-type": "application/javascript; charset=utf-8"
    // … more headers
  },
  "body": null,
  "error": "The response is larger than 2 MiB"
}
```

A narrower pattern leaves more room for the responses you want.

## Cost and speed

A request with `network` counts as 1 request, whatever the number of responses.

Set [meta](/docs/api/parameters/meta) to <Type children='false'/> when you only need the responses. With metadata on, the page loads twice.

`network` loads the page in a browser, so it cannot be combined with [prerender](/docs/api/parameters/prerender) set to <Type children='false'/>. That request fails with [EINVALQUERY](/docs/api/basics/error-codes#einvalquery).

## Pages behind a login

To send a cookie, use the `x-api-header-cookie` request header with a [cacheKey](/docs/api/parameters/cacheKey):

```bash
curl -G https://pro.microlink.io \
  -H 'x-api-key: YOUR_API_TOKEN' \
  -H 'x-api-header-cookie: session=YOUR_SESSION_COOKIE' \
  -d url=https://quotes.toscrape.com/scroll \
  -d 'network=https://quotes.toscrape.com/api/*' \
  -d meta=false \
  -d cacheKey=YOUR_RANDOM_VALUE
```

The header keeps the cookie out of the request URL. A `network` response to a request with a cookie is not cached, so each one loads the page again.

The `cacheKey` is still required. Without it, the request can get a copy that was cached earlier for the same URL, made without the cookie. Use a different value for each user, hard to guess, as the [private pages guide](/docs/guides/common/private-pages#give-each-user-a-separate-cache-entry) explains.

The cookie goes only to the host of the `url`. When the page at `app.example.com` calls `api.example.com`, that call does not carry it.

Send the request from your server, never from the browser.
