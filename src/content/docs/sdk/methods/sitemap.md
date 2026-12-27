---
title: 'sitemap'
description: 'List every page of a website with the Microlink SDK. Await the whole list, or loop over it with for await on very large sites. Paging is automatic.'
---

Lists the pages of a site, even when the site has no sitemap file. Paging is automatic, so there is no cursor to follow:

```js
import createClient from 'microlink.io'

const microlink = createClient()

const { pages, total, errors } = await microlink.sitemap('https://microlink.io')

console.log(`${pages.length} of ${total} pages`)
```

It works without an API key. The examples below use the same `microlink` client.

## The result

- `pages` `<object[]>`: the pages, sorted by URL.
  - `url` `<string>`: the full URL of the page.
  - `lastmod` `<string | null>`: when the page last changed, as the site wrote it, or `null` when the site gives no date.
- `total` `<number>`: how many pages match your filters, even when `limit` returns fewer.
- `errors` `<object[]>`: the sitemaps that could not be read, each with its `url` and a `message`. When it is not empty, the list may be incomplete.

## Get the whole list

With `await`, you get every page at once, after as many requests as it takes:

```js
const { pages } = await microlink.sitemap('https://microlink.io')
const urls = pages.map(({ url }) => url)
```

If one of the requests fails, the call throws a [MicrolinkError](/docs/sdk/getting-started/errors) and returns no pages.

## Loop over a very large site

With `for await`, you get the pages one by one, without waiting for the whole list or keeping it in memory:

```js
for await (const page of microlink.sitemap('https://microlink.io')) {
  console.log(page.url, page.lastmod)
}
```

The next request is made only when the pages of the last one run out, and leaving the loop stops it. If a later request fails, the loop throws after giving you the earlier pages.

The loop gives only pages. Use `await` when you need `total` or `errors`.

## How many requests it spends

Each request brings up to 50,000 pages, or about 8 MB, whichever comes first:

| Pages you read | `await` | `for await` |
|----------------|---------|-------------|
| 600 | 1 request | 1 request |
| 120,000 | 3 requests | 3 requests |
| The first 60,000 of 120,000 | 2 requests, with `limit: 60000` | 2 requests, with `limit` or a `break` |
| The first 100 of 120,000 | 1 request, with `limit: 100` | 1 request, with `limit` or a `break` |

Very long URLs can reach 8 MB before 50,000 pages, and then it takes more requests. See [rate limit](/docs/api/basics/rate-limit) for the requests of each plan.

## Options

- `include` `<string | string[]>`: lists only the pages whose path matches, such as `'/docs/*'`.
- `exclude` `<string | string[]>`: leaves out the pages whose path matches. It wins over `include`.
- `subdomains` `<boolean>`: also lists the pages of the subdomains (default: `false`).
- `limit` `<number>`: the most pages you want in total. Without it, you get all of them.

The [sitemap parameter](/docs/api/parameters/sitemap#options) explains the patterns. Any [shared option](/docs/sdk/getting-started/options) applies too.

## Examples

At most 100 pages of one section:

```js
const { pages } = await microlink.sitemap('https://microlink.io', {
  include: '/docs/*',
  limit: 100
})
```

The site and its subdomains, without the blog:

```js
const { pages } = await microlink.sitemap('https://microlink.io', {
  exclude: '/blog/*',
  subdomains: true
})
```

The pages that changed this month:

```js
const { pages } = await microlink.sitemap('https://microlink.io')
const month = new Date().toISOString().slice(0, 7)
const changed = pages.filter(({ lastmod }) => lastmod?.startsWith(month))
```

It lists what the sitemap says and never opens the pages, so a listed page may be gone. To read each one, pass its `url` to another method, such as [markdown](/docs/sdk/methods/markdown).
