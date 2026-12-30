---
title: 'Introducing sitemap'
subtitle: 'The pages of a website, as JSON'
description: 'List the pages of any website with one Microlink API request. Filter by path, follow a cursor on large sites, or let the SDK read the whole list for you.'
authors:
  - kiko
date: '2026-12-30'
---

import { MultiCodeEditorInteractive } from 'components/markdown/MultiCodeEditorInteractive'

Starting today, the Microlink API can list the pages of a website. Add [sitemap](/docs/api/parameters/sitemap) to a request and you get their URLs as JSON, with the date each page last changed when the site gives one. It works on every plan, and without an API key on the free endpoint, which has a [daily limit](/docs/api/basics/rate-limit).

<MultiCodeEditorInteractive mqlCode={{ url: 'https://microlink.io', sitemap: true }} />

**TL;DR**

- One request lists 10,000 pages by default, and up to **50,000 pages** with `limit`. A `cursor` gets the next ones.
- On December 30, 2026, microlink.io answered with **605 pages in under a second**.
- The [SDK](/docs/sdk/methods/sitemap) follows the cursor for you. It listed **815,627 pages** of figma.com in 17 requests.
- A site with no sitemap file still gets an answer: the links on the page you send.
- A sitemap that fails does not fail the request. What could not be read is in `errors`.

## The list comes before the work

Turning a site into Markdown, checking its titles or moving it to a new domain starts with the same question: which pages does it have?

Many sites publish that list in a sitemap, but reading it takes code. The file can be named in `robots.txt` or sit at a default address, it can be compressed, and it can point to hundreds of other sitemaps. `sitemap` does that reading and gives you one sorted list.

## One parameter, one list

This request asks for the first two PDF guides in our docs. It uses an API key, so it goes to `pro.microlink.io`. Without one, use `api.microlink.io` and leave out the header:

```bash
curl -G https://pro.microlink.io \
  -H "x-api-key: $MICROLINK_API_KEY" \
  -d url=https://microlink.io \
  -d 'sitemap.include=/docs/guides/pdf/*' \
  -d sitemap.limit=2
```

The part to read is `data.sitemap`, with the pages and the `cursor` that gets the next ones. Here is the answer, formatted and without the fields that this request does not use:

```json
{
  "status": "success",
  "data": {
    "url": "https://microlink.io/",
    "sitemap": {
      "source": "sitemap",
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

Each call counts as 1 request, whatever the number of pages. A call with a `cursor` is a new one.

## Ask only for the part you need

The `url` sets how much of the site is listed. `https://microlink.io` lists the whole site, and `https://microlink.io/docs` lists only the docs.

Four options narrow or widen the list:

- **`include`** keeps the pages whose path matches, such as `/docs/*`. The `*` matches any text, and a pattern without it matches that path only. It takes up to 20 patterns.
- **`exclude`** leaves out the pages whose path matches, and wins over `include`.
- **`subdomains`** adds the pages of the subdomains that the sitemaps name.
- **`limit`** sets the most pages in one answer, from 1 to 50,000. The default is 10,000, and an answer also stops at about 8&nbsp;MB. In the SDK, it is the most pages in total, and there is no default.

## The SDK follows the cursor

A large site takes several requests. With [microlink.io](https://www.npmjs.com/package/microlink.io) 1.22.0 or later, `microlink.sitemap` makes them for you. Install it with `npm install microlink.io`, and save this as `list.mjs`:

```js
import createClient from 'microlink.io'

const microlink = createClient({ apiKey: process.env.MICROLINK_API_KEY })

const list = microlink.sitemap('https://microlink.io')
let count = 0

for await (const { url, lastmod } of list) {
  count++
  console.log(url, lastmod)
}

console.log(count, 'of', list.total, 'pages', list.errors)
```

Set `MICROLINK_API_KEY` to your key, or leave `apiKey` out to use the free endpoint, and run it with `node list.mjs`. On December 30, 2026 it ended with `605 of 605 pages []`, and the request behind it took under a second. The loop gives you the pages one by one and asks for more only when it runs out. If you want an array instead, `await` the same call and read its `pages`.

We ran the same loop on figma.com that day. It got 815,627 pages, none repeated, in 17 requests. One of the site's sitemaps answered with a 500, and `list.errors` named it.

From a terminal, the CLI prints a list as JSON with no code. This one has only our blog posts:

```bash
npx microlink.io sitemap https://microlink.io --include='/blog/*'
```

## Your AI agent can list a site too

Version 4.0.0 of the [Microlink MCP](/docs/api/getting-started/mcp) has a `microlink_sitemap` tool. Connect it to your AI app and ask in plain words:

> List the blog posts of https://microlink.io

The tool takes the same filters and gives the agent 100 pages at a time by default, with a `cursor` to ask for more. When we called it on December 30, 2026 with `include` set to `/blog/*`, it listed our 40 blog posts.

## A site without a sitemap still answers

The API looks for a sitemap in this order, and stops at the first place that has one:

1. The sitemaps named in `robots.txt`.
2. `/sitemap.xml`, then `/sitemap-index.xml`.

When there is none, or none of the files named in `robots.txt` can be read, it collects the links on the page you send. That is a shorter list, because it covers one page and not the whole site. The front page of Hacker News, which has no sitemap, gave 134 addresses that way.

## Blocked sites, on paid plans

Some sites refuse requests that come from a data center, even for their sitemap. With a paid API key, the API asks for a blocked file again through a proxy. You change nothing in the request, and the `x-fetch-mode` response header ends in `-proxy` when it happened.

We tried it on a travel site that blocks these requests. One request with `limit` set to 50,000 listed 48,512 pages in 13 seconds.

It does not get past every block. One request reads up to 25 [blocked files](/docs/api/parameters/sitemap#blocked-sites) this way, and fewer on a site that is harder to open. A file that stays blocked is listed in `errors`. On a site with more blocked files than that, a list that takes several requests may miss pages.

## Check that a list is complete

When one sitemap can't be read, you still get the pages of the others, and `errors` has a `url`, a `code` and a `message` for what is missing.

On a list that takes several requests, also compare the pages you got with `total`, as `list.mjs` does. A site can stop answering part way, and then pages are missing even when `errors` is empty.

If you follow the `cursor` yourself, check that each answer is not [partial](/docs/api/parameters/sitemap#partial-answers) before you use its `cursor`. An answer is partial when one of these is true:

- An entry in `errors` has a `code` that ends in `TIMEOUT`.
- The `total` is under half of the highest one you got before.

The `cursor` of a partial answer can skip pages, so send that request again with [force](/docs/api/parameters/force) first. If the second answer is not partial, keep it. The docs say [which one to keep](/docs/api/parameters/sitemap#partial-answers) in the other cases. The SDK does all this for you, up to 3 times per list, and each repeat counts as 1 request.

Two limits to know:

- One request reads up to 500 sitemap files. On a site with more, `errors` says how many were left out.
- The listed pages are never opened. The list is what the sitemap says, so a page in it may be gone.

## In your browser, with no code

The [sitemap extractor](/tools/sitemap) lists the pages of a site in your browser, with no account. Paste any page of a site and it lists the whole site, not only that page. It shows up to 10,000 pages at first, and **Load more** brings the next ones. Filter the list by path, then copy it or download it as a text file.

The dashboard playground has a [Sitemap entry](https://dashboard.microlink.io/playground?product=sitemap) too, once you sign in.

## Get started

Run the first example on this page with your own site, then read:

- The [sitemap](/docs/api/parameters/sitemap) parameter: every option, every error code, and a complete cursor loop in Python.
- The [sitemap](/docs/sdk/methods/sitemap) method: how many requests a list takes, and how to check it at the end.
- The [markdown](/docs/api/parameters/markdown) parameter, to read each page you listed.
