---
title: 'sitemap'
description: 'List every page of a website as JSON, with the date each one last changed. Filter by path, include subdomains, and follow a cursor on large sites.'
---

import { MultiCodeEditorInteractive } from 'components/markdown/MultiCodeEditorInteractive'
import { Type, TypeContainer } from 'components/markdown/Type'

Type: <TypeContainer><Type children='<boolean>'/> | <Type children='<object>'/></TypeContainer><br/>
Default: <Type children='false'/>

It lists the pages of a site, even when the site has no sitemap file, so you can map a website before you extract, audit or migrate it.

<MultiCodeEditorInteractive mqlCode={{
    url: 'https://microlink.io',
    sitemap: {
      include: '/docs/guides/pdf/*',
      limit: 2
    }
  }} />

Set it to <Type children='true'/> to use the default of every option. It works on every plan, and on the free endpoint without an API key.

## The response

`data.sitemap` has the pages and what you need to ask for more:

```json
{
  "status": "success",
  "data": {
    "sitemap": {
      "total": 6,
      "pages": [
        {
          "url": "https://microlink.io/docs/guides/pdf/caching-and-performance",
          "lastmod": "2026-12-03T00:00:00.000Z"
        },
        {
          "url": "https://microlink.io/docs/guides/pdf/embedding",
          "lastmod": "2026-12-03T00:00:00.000Z"
        }
      ],
      "cursor": "eyJhZnRlciI6Imh0dHBzOi8vbWljcm9saW5rLmlvL2RvY3MvZ3VpZGVzL3BkZi9lbWJlZGRpbmcifQ",
      "errors": []
    }
  }
}
```

- `total`: how many pages match your filters, not only the ones in this answer. It can change between calls, because a live site can answer each one differently.
- `pages`: the pages in this answer, sorted by URL.
  - `url`: the full URL of the page.
  - `lastmod`: when the page last changed, copied from the sitemap as the site wrote it. It is `null` when the site gives no date.
- `cursor`: the value to send to get the next pages, or `null` when there are no more.
- `errors`: what could not be read, each with a `url` and a `message`. It is empty when everything was read.

A sitemap that cannot be read does not fail the request. The answer has the pages of the others, and the list may be incomplete:

```json
{
  "errors": [
    {
      "url": "https://example.com/sitemap-old.xml",
      "message": "The sitemap answered 404"
    },
    {
      "url": "https://example.com",
      "message": "Only 500 sitemaps are read per request. Not read: 120"
    }
  ]
}
```

It has up to 100 entries. Two of them are counts, with the `url` you sent, and they are always listed when they apply:

- `Only 500 sitemaps are read per request. Not read: 120`: the site has more sitemaps than one request reads.
- `Some sitemap addresses are not valid. Not listed: 30`: more invalid addresses than fit in the list.

A count that ends in `or more` was cut by the time of the request. See [partial answers](#partial-answers).

## Where the pages come from

It stops at the first of these that gives a sitemap:

1. The sitemaps named in `robots.txt`.
2. `/sitemap.xml`, then `/sitemap-index.xml`.

When there is none, it collects the links on the page you send as [url](/docs/api/parameters/url).

The `url` also sets how much of the site is listed. `https://microlink.io` lists the whole site, and `https://microlink.io/docs` lists only that page and the ones under it. When the `url` is a sitemap file, ending in `.xml`, `.txt`, `.xml.gz` or `.txt.gz`, only that sitemap is read.

## Options

In a raw URL, write each option with a dot, such as `sitemap.limit=100`. Any option turns `sitemap` on.

### include

Type: <TypeContainer><Type children='<string>'/> | <Type children='<string[]>'/></TypeContainer>

Lists only the pages whose path matches. A pattern starts with `/`, and `*` matches any text. Without `*`, it matches that path only.

Send up to 20 patterns, and a page is listed when it matches any of them:

<MultiCodeEditorInteractive mqlCode={{
    url: 'https://microlink.io',
    sitemap: {
      include: ['/docs/guides/*', '/blog/*'],
      exclude: '/docs/guides/search/*'
    }
  }} />

To write the list yourself in a raw URL, repeat the parameter:

```bash
curl -G https://api.microlink.io \
  -d url=https://microlink.io \
  -d 'sitemap.include=/docs/guides/*' \
  -d 'sitemap.include=/blog/*' \
  -d 'sitemap.exclude=/docs/guides/search/*'
```

### exclude

Type: <TypeContainer><Type children='<string>'/> | <Type children='<string[]>'/></TypeContainer>

Leaves out the pages whose path matches, with the same patterns as [include](#include). A page that matches both is left out.

### subdomains

Type: <Type children='<boolean>'/><br/>
Default: <Type children='false'/>

Also lists the pages of the subdomains, such as `docs.example.com` for `example.com`, when the sitemaps name them:

<MultiCodeEditorInteractive mqlCode={{
    url: 'https://microlink.io',
    sitemap: { subdomains: true }
  }} />

### limit

Type: <Type children='<number>'/><br/>
Default: <Type children='10000'/>

The most pages in one answer, from 1 to 50,000. `total` still counts every page that matches.

### cursor

Type: <Type children='<string>'/>

The `cursor` of the previous answer, exactly as you got it. The answer has the pages after the last one you received.

## Get the next pages

An answer with a `cursor` has more pages behind it. Send the same request again with that value:

<MultiCodeEditorInteractive mqlCode={{
    url: 'https://microlink.io',
    sitemap: {
      include: '/docs/guides/pdf/*',
      limit: 2,
      cursor: 'eyJhZnRlciI6Imh0dHBzOi8vbWljcm9saW5rLmlvL2RvY3MvZ3VpZGVzL3BkZi9lbWJlZGRpbmcifQ'
    }
  }} />

Repeat until `cursor` is `null`. When an answer is [partial](#partial-answers), ask for it again before you follow its cursor:

```python
import requests

def ask(params):
    response = requests.get("https://api.microlink.io", params=params)
    response.raise_for_status()
    return response.json()["data"]["sitemap"]

def is_partial(sitemap):
    messages = [error["message"] for error in sitemap["errors"]]
    return any(" in time" in m or m.endswith(" or more") for m in messages)

params = {
    "url": "https://microlink.io",
    "sitemap.include": "/docs/*",
    "sitemap.limit": 100
}
pages = []

while True:
    sitemap = ask(params)
    if is_partial(sitemap):
        sitemap = ask({**params, "force": "true"})
    pages += sitemap["pages"]
    if sitemap["cursor"] is None:
        break
    params["sitemap.cursor"] = sitemap["cursor"]

print(len(pages), "of", sitemap["total"])
```

Keep the same `url`, `include`, `exclude` and `subdomains` in every call. If they change, the list can miss pages.

From JavaScript, the [sitemap method](/docs/sdk/methods/sitemap) of the SDK follows the cursor for you.

### Partial answers

A request can run out of time before it reads every sitemap. The answer still succeeds, and `errors` says so, with a message such as `The sitemap was not read in time`.

The `cursor` of that answer can skip the pages of the sitemaps it did not read. Send the same request again before you follow it, with [force](/docs/api/parameters/force) set to <Type children='true'/>, because an answer with errors is cached for 1 minute.

If the second answer is partial too, the site is too slow for the [timeout](/docs/api/parameters/timeout) of your plan. You can go on with the cursor, but the list may miss pages.

Repeating the request does not help with other errors, such as a sitemap that answers 404 or a site with more than 500 sitemaps.

## Limits

- It lists what the sitemap says and never opens the pages, so a listed page may be gone.
- One request reads up to 500 sitemap files, index files included. On a site with more, it always reads the same first 500, and no `cursor` reaches the pages of the rest. To list one of those, send its address as the `url`.
- A sitemap can be up to 50 MB uncompressed, and up to 5 indexes deep.
- An answer stops at about 8 MB, even below the `limit`, and returns a `cursor`.

## Cost and speed

A call counts as 1 request, whatever the number of pages. Each call with a `cursor` is another one, so a high `limit` spends fewer. A request you repeat counts too. See [rate limit](/docs/api/basics/rate-limit).

Most sites answer in a few seconds. A very large one can use the whole [timeout](/docs/api/parameters/timeout) of your plan.

The metadata of the page is left out, which keeps the request fast. Set [meta](/docs/api/parameters/meta) to <Type children='true'/> to get it too.

A `limit` over 50,000, a `cursor` that Microlink did not return or that belongs to another site, and an option that does not exist all fail with [EINVALQUERY](/docs/api/basics/error-codes#einvalquery).
