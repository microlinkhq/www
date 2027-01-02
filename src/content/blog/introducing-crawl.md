---
title: 'Introducing crawl'
subtitle: 'Run one request on every page of a site'
description: 'Send one Microlink API request with crawl and it runs on every page of a website in the background. Read the pages in a loop, or get them in a webhook.'
authors:
  - kiko
date: '2027-01-01'
---

import { MultiCodeEditorInteractive } from 'components/markdown/MultiCodeEditorInteractive'

Starting today, the Microlink API can run a request on every page of a website. Add [crawl](/docs/api/parameters/crawl) to a request and the API lists the site's pages and requests each one in the background. Each page gets the answer the API gives for its URL alone.

<MultiCodeEditorInteractive mqlCode={{ url: 'https://microlink.io', crawl: { include: '/docs/guides/pdf/*', limit: 2 }, markdown: true }} />

**TL;DR**

- One request starts a crawl. Each later call reads its progress, and the answer is a `200` when it ends.
- Each page costs **1 request**, except pages the edge cache already has. The call that starts the crawl costs 1 too, and so does each call that reads it.
- On microlink.io, **606 pages took 166 seconds**, with 0 failed and each page requested once, measured on December 31, 2026.
- Pages are kept for **24 hours** after the crawl ends, or for the [ttl](/docs/api/parameters/ttl) of the call that starts the crawl, which needs an API key.
- The [SDK](/docs/sdk/methods/crawl) waits for the crawl for you, and the MCP server has a `microlink_crawl` tool.

## One request starts the crawl

Add `crawl.limit` to a request, and the API starts the crawl. `limit` is required, and it sets the most pages to request, from 1 to 10,000. `crawl.include` keeps only the pages whose path matches. This request asks for the first two blog posts whose path starts with `/blog/introducing-`, and gets their Markdown:

```bash
curl -i -G https://pro.microlink.io \
  -H "x-api-key: $MICROLINK_API_KEY" \
  -d url=https://microlink.io \
  -d 'crawl.include=/blog/introducing-*' \
  -d crawl.limit=2 \
  -d markdown=true
```

It uses an API key, so it goes to `pro.microlink.io`. Without one, use `api.microlink.io` and leave out the header. The free endpoint can crawl too, but its 5 requests a day cover only the start, three pages and one check.

The first answer is a `202`. The `Retry-After` header says how many seconds to wait, and `total` is the number of pages the crawl will request, or `null` while the API is still listing them:

```json
{
  "status": "pending",
  "data": {
    "crawl": {
      "started": true,
      "total": 2,
      "completed": 0,
      "failed": 0
    }
  }
}
```

## The same request reads the progress

Send the same request again after the wait. Each call counts as a request, so asking sooner only costs more.

When the crawl ends, the same request answers `200` with the pages. This answer is cut short: the `data` of each page shows only its `title` and `markdown`, and the Markdown is replaced by `…`.

```json
{
  "status": "success",
  "data": {
    "crawl": {
      "total": 2,
      "completed": 2,
      "failed": 0,
      "stopped": null,
      "pages": [
        {
          "url": "https://microlink.io/blog/introducing-detach",
          "statusCode": 200,
          "data": {
            "title": "Introducing detach - Microlink Blog",
            "markdown": "…"
          },
          "error": null
        },
        {
          "url": "https://microlink.io/blog/introducing-network",
          "statusCode": 200,
          "data": {
            "title": "Introducing network: read the API behind a page - Microlink Blog",
            "markdown": "…"
          },
          "error": null
        }
      ],
      "cursor": null,
      "errors": [],
      "truncated": true,
      "disallowed": 0,
      "endedAt": "2026-12-31T21:00:30.580Z",
      "expiresAt": "2027-01-01T21:00:35.267Z"
    }
  }
}
```

`truncated` is `true` because the crawl stopped at your limit, and the site may have more pages.

One answer holds up to about 8 MB of pages. When there are more, `cursor` has a value: send the same request with it to read the next ones. Here it is `null`, so there are no more pages to read.

## The SDK waits for the crawl

With microlink.io 2.2.0 or later, `microlink.crawl` makes the calls for you. Install it with `npm install microlink.io`, and set `MICROLINK_API_KEY` in your environment:

```js
import createClient from 'microlink.io'

const microlink = createClient({ apiKey: process.env.MICROLINK_API_KEY })

const { pages, completed, failed } = await microlink.crawl(
  'https://microlink.io',
  {
    include: '/blog/introducing-*',
    limit: 3,
    meta: false,
    data: { markdown: { attr: 'markdown' } }
  }
)

console.log(`${completed} pages, ${failed} failed`)
for (const { url, data, error } of pages) {
  console.log(url, error ? error.code : `${data.markdown.length} characters`)
}
```

`pages` is sorted by URL. A page that fails has an `error` with a `code`, and the other pages still come back.

A big crawl does not need to fit in memory. A `for await` loop gives you the pages one by one, after the crawl ends:

```js
const crawl = microlink.crawl('https://microlink.io', {
  include: '/blog/introducing-*',
  limit: 3
})

for await (const { url, error } of crawl) {
  console.log(url, error ? error.code : 'ok')
}

if (crawl.stopped) console.warn('It ended early:', crawl.stopped)
if (crawl.truncated) console.warn('The site may have more pages', crawl.errors)
```

## Every page is a full request, and each one costs 1

A page takes the same parameters as a normal request: `markdown`, `data`, `screenshot`, `pdf` or the metadata you get by default. A page that fails never fails the crawl. Its `error.code` says why: `ENOTFOUND` means the page answered 404 or 410, `ETOOLARGE` means its result is over 8 MB, and `ELOST` means the result was lost, so the page is not requested again.

The call that starts the crawl is 1 request. Each call that checks it or reads its pages is 1 request. Each page is 1 request, also when it fails, except the pages the edge cache already has. A crawl of 50 pages that you check 3 times takes about 54 requests. A webhook needs no checks, so when all the pages fit in one delivery, the same crawl takes about 51.

## The pages wait for you, or for a webhook

The pages are kept for 24 hours after the crawl ends, whether you read them or not. To read them later, send a longer [ttl](/docs/api/parameters/ttl) in the call that starts the crawl, with an API key.

The same request returns the kept crawl instead of starting a new one, so check `endedAt` when the age of the pages matters. After they expire, the same request starts a new crawl, and every page costs again. To read a crawl without ever starting one, set `crawl.start` to `false`. When there is no crawl to read, the API answers `ECRAWLNOTFOUND`.

Or set `detach.webhook` in the first call, and the API posts the answer to your URL when the crawl ends. If that first call answers `200` at once, nothing is posted: read the pages from that answer. A delivery also holds up to about 8 MB of pages, so when its `cursor` has a value, send the same request with it to read the rest. The URL must be `https` and resolve to a public address. The request needs an API key, which signs each delivery: the `webhook-signature` header is an HMAC-SHA256 of the message id, the timestamp and the body, keyed with that key. A webhook delivery is free.

## A 606-page site finishes in under three minutes

We crawled microlink.io on December 31, 2026, on production.

- 606 pages in 166 seconds, with 0 failed and each page requested once.
- 500 pages in 143 seconds.
- 100 pages in 31 seconds.
- A crawl that ran through a deploy lost no page and repeated none.

## The terminal and your AI agent can crawl too

The CLI has a `crawl` command with the same options, and it prints the same result as the SDK, as JSON:

```bash
npx microlink.io crawl https://microlink.io --limit=3 --include='/blog/introducing-*' --meta=false --data='{"markdown":{"attr":"markdown"}}'
```

Version 4.3.0 of the [Microlink MCP](/docs/api/getting-started/mcp) has a `microlink_crawl` tool. It reads the metadata, Markdown or your own fields of up to 10,000 pages of a site, in the background.

Run the first example on this page with your own `url` and `include`, then read:

- The [crawl](/docs/api/parameters/crawl) parameter: every option, every error code, and a complete loop in Python.
- The [crawl](/docs/sdk/methods/crawl) method: the result, and how to stop waiting and come back later.
- [Crawl a site](/docs/guides/common/crawl-a-site): a whole crawl from start to end, with a webhook.

**Updated on January 2, 2027.** A crawl now follows `ttl`, as any other request. When this post came out, the pages were kept for 24 hours after you first read them, or for 28 days when nobody did. A crawl that started before the change keeps that rule, and so does the `expiresAt` in the example above.
