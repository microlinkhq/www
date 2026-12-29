---
title: 'Introducing sitemap'
subtitle: 'Every page of a website, as JSON'
description: 'List the pages of any website with one Microlink API request. Filter by path, follow a cursor on large sites, or let the SDK read the whole list for you.'
authors:
  - kiko
date: '2026-12-30'
---

import { MultiCodeEditorInteractive } from 'components/markdown/MultiCodeEditorInteractive'

Starting today, the Microlink API can list the pages of a website. Add [sitemap](/docs/api/parameters/sitemap) to a request and you get their URLs as JSON, with the date each page last changed when the site gives one. It works on every plan, and on the free endpoint without an API key.

<MultiCodeEditorInteractive mqlCode={{ url: 'https://microlink.io', sitemap: true }} />

**TL;DR**

- One request lists up to **50,000 pages**, and a `cursor` gets the next ones.
- On December 30, 2026, microlink.io answered with **605 pages in under a second**.
- The [SDK](/docs/sdk/methods/sitemap) follows the cursor for you. It listed **815,627 pages** of figma.com in 17 requests.
- A site with no sitemap file still gets an answer: the links on the page you send.
- What could not be read is in `errors`, so you know when a list may be incomplete.

## The list comes before the work

Turning a site into Markdown, checking its titles or moving it to a new domain starts with the same question: which pages does it have?

Many sites publish that list in a sitemap, but reading it takes code. The file can be named in `robots.txt` or sit at a default address, it can be compressed, and it can point to hundreds of other sitemaps. `sitemap` does that reading and gives you one sorted list.

## One parameter, one list

This request asks for the first two PDF guides in our docs:

```bash
curl -G https://pro.microlink.io \
  -H "x-api-key: $MICROLINK_API_KEY" \
  -d url=https://microlink.io \
  -d 'sitemap.include=/docs/guides/pdf/*' \
  -d sitemap.limit=2
```

The part to read is `data.sitemap`, with the pages and the `cursor` that gets the next ones:

```json
{
  "status": "success",
  "data": {
    "url": "https://microlink.io/",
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

`total` counts every page that matches, not only the two in this answer. To get the next two, send the same request with `sitemap.cursor` set to that `cursor`. When it is `null`, there are no more pages.

A request counts as 1, whatever the number of pages. Each call with a `cursor` is another one.

## Ask only for the part you need

The `url` sets how much of the site is listed. `https://microlink.io` lists the whole site, and `https://microlink.io/docs` lists only the docs.

Four options narrow or widen the list:

- **`include`** keeps the pages whose path matches, such as `/docs/*`. It takes up to 20 patterns.
- **`exclude`** leaves out the pages whose path matches, and wins over `include`.
- **`subdomains`** adds the pages of the subdomains that the sitemaps name.
- **`limit`** sets the most pages in one answer, from 1 to 50,000. The default is 10,000.

## The SDK reads the whole list

A large site takes several requests. With [microlink.io](https://www.npmjs.com/package/microlink.io) 1.21.0 or later, `microlink.sitemap` makes them for you. Install it with `npm install microlink.io`, and save this as `list.mjs`:

```js
import createClient from 'microlink.io'

const microlink = createClient({ apiKey: process.env.MICROLINK_API_KEY })

const list = microlink.sitemap('https://microlink.io')

for await (const { url, lastmod } of list) {
  console.log(url, lastmod)
}

console.log(list.total, 'pages', list.errors)
```

Run it with `node list.mjs`. On December 30, 2026 it printed 605 pages, and the request behind it took under a second. The loop gives you the pages one by one and asks for more only when it runs out. If you want an array instead, `await` the same call and read its `pages`.

We ran the same loop on figma.com that day. It got 815,627 pages, none repeated, in 17 requests. One of the site's sitemaps answered with a 500, and `list.errors` named it.

From a terminal, the CLI prints the same list with no code:

```bash
npx microlink.io sitemap https://microlink.io --include='/blog/*'
```

## A site without a sitemap still answers

The API looks for a sitemap in this order, and stops at the first place that has one:

1. The sitemaps named in `robots.txt`.
2. `/sitemap.xml`, then `/sitemap-index.xml`.

When there is none, it collects the links on the page you send. That is a shorter list, because it covers one page and not the whole site. The front page of Hacker News, which has no sitemap, gave 134 addresses that way.

## Blocked sites, on paid plans

Some sites refuse requests that come from a data center, even for their sitemap. With a paid API key, the API asks for a blocked file again through a proxy. You change nothing in the request, and the `x-fetch-mode` response header ends in `-proxy` when it happened.

We tried it on a travel site that blocks these requests. One request listed 48,512 pages in 13 seconds.

It does not get past every block. One request reads up to 25 [blocked files](/docs/api/parameters/sitemap#blocked-sites) this way, and fewer on a site that is harder to open. A file that stays blocked is listed in `errors`.

## You can tell when a list is incomplete

A sitemap that fails does not fail the request. You get the pages of the others, and `errors` has a `url`, a `code` and a `message` for what is missing.

A `code` that ends in `TIMEOUT` means the request ran out of time. Send it again with [force](/docs/api/parameters/force) before you follow its `cursor`, because that cursor can skip the pages that were not read. The SDK does this for you, up to 3 times per list.

Two limits to know:

- One request reads up to 500 sitemap files. On a site with more, `errors` says how many were left out.
- The listed pages are never opened. The list is what the sitemap says, so a page in it may be gone.

{/* TODO(mcp): add the `microlink_sitemap` MCP tool here once it is live. */}

{/* TODO(tool): link the /tools/sitemap page here once it is live. */}

{/* TODO(dashboard): mention sitemap in the dashboard playground here once it is live. */}

## Get started

Run the first example on this page with your own site, then read:

- The [sitemap](/docs/api/parameters/sitemap) parameter: every option, every error code, and a complete cursor loop in Python.
- The [sitemap](/docs/sdk/methods/sitemap) method: how many requests a list takes, and how to check it at the end.
- The [markdown](/docs/api/parameters/markdown) parameter, to read each page you listed.
