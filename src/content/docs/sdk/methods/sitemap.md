---
title: 'sitemap'
description: 'List the pages of a website with the Microlink SDK. Await the whole list, or loop over it with for await on very large sites. Paging is automatic.'
---

import { SdkExample } from 'components/markdown/SdkExample'

Lists the pages of a site, even when the site has no sitemap file. Paging is automatic, so there is no cursor to follow:

<SdkExample mqlCode={{
  url: 'https://microlink.io',
  meta: false,
  sitemap: { limit: 50000 }
}}>

```js
import createClient from 'microlink.io'

const microlink = createClient()

const { pages, total, errors } = await microlink.sitemap('https://microlink.io')

console.log(`${pages.length} of ${total} pages`)
```

</SdkExample>

It works without an API key. The examples below use the same `microlink` client.

## The result

- `source` `<string>`: where the pages come from. It is `'links'` when a request could read no sitemap: the pages of that request are only the links of the page you sent, so the site may have more. Otherwise it is `'sitemap'`. An answer cached before this field existed doesn't have it.
- `pages` `<object[]>`: the pages, sorted by URL.
  - `url` `<string>`: the full URL of the page.
  - `lastmod` `<string | null>`: when the page last changed, as the site wrote it, or `null` when the site gives no date.
- `total` `<number>`: how many pages match your filters, even when `limit` returns fewer. It can change between calls, because a live site can answer each one differently.
- `errors` `<object[]>`: what could not be read, each with a `url`, a `code` and a `message`. When it is not empty, the list may be incomplete. The [sitemap parameter](/docs/api/parameters/sitemap#error-codes) explains each code.

## Get the whole list

With `await`, you get the whole list at once, after as many requests as it takes:

<SdkExample mqlCode={{
  url: 'https://microlink.io',
  meta: false,
  sitemap: { limit: 50000 }
}}>

```js
const { pages } = await microlink.sitemap('https://microlink.io')
const urls = pages.map(({ url }) => url)
```

</SdkExample>

If one of the requests fails, the call throws a [MicrolinkError](/docs/sdk/getting-started/errors) and returns no pages.

## Loop over a very large site

With `for await`, you get the pages one by one, without waiting for the whole list or keeping it in memory:

```js
const list = microlink.sitemap('https://microlink.io')
let count = 0

for await (const page of list) {
  count++
  console.log(page.url, page.lastmod)
}

if (list.errors.length > 0) {
  console.warn('Pages can be missing', list.errors)
}

if (count < list.total) {
  console.warn(`Only ${count} of ${list.total} pages, run it again later`)
}

if (list.source === 'links') {
  console.warn('A request read no sitemap, so the site may have more pages')
}
```

The next request is made only when the pages of the last one run out, and leaving the loop stops it. If a later request fails, the loop throws after giving you the earlier pages.

The loop ends as usual when pages are missing, so check the list once after it:

- `list.errors`: what could not be read so far. When it is not empty, pages can be missing.
- `list.total`: the highest `total` of the requests so far, and 0 before the first answer. When you set no `limit` and got fewer pages, either the site changed between requests, by a few pages, or it stopped answering part way, even if `list.errors` is empty.
- `list.source`: [where the pages come from](#the-result). It is `'links'` as soon as one answer of the list had no sitemap to read, and `undefined` before the first answer.

## How many requests it spends

Each request brings up to 50,000 pages, or about 8 MB, whichever comes first:

| Pages you read | `await` | `for await` |
|----------------|---------|-------------|
| 600 | 1 request | 1 request |
| 120,000 | 3 requests | 3 requests |
| The first 60,000 of 120,000 | 2 requests, with `limit: 60000` | 2 requests, with `limit` or a `break` |
| The first 100 of 120,000 | 1 request, with `limit: 100` | 1 request, with `limit` or a `break` |

Very long URLs can reach 8 MB before 50,000 pages, and then it takes more requests.

When the list takes several requests, one can run out of time, or have a `total` under half of the highest one because the site blocked it. Going on from it could skip pages. The method repeats that request first, up to 3 times per list, and each repeat counts as one more. It keeps a repeat that read everything, or else the answer with the highest `total`. If that does not help, the list goes on without those pages, or ends there. `errors` then has what failed, such as an entry with the code `ETIMEOUT`.

A site with more than 500 sitemap files is never listed whole, because a request reads only the first 500. `errors` then says how many were not read. The [limits](/docs/api/parameters/sitemap#limits) of the parameter apply here too.

See [rate limit](/docs/api/basics/rate-limit) for the requests of each plan.

## Options

- `include` `<string | string[]>`: lists only the pages whose path matches, such as `'/docs/*'`.
- `exclude` `<string | string[]>`: leaves out the pages whose path matches. It wins over `include`.
- `subdomains` `<boolean>`: also lists the pages of the subdomains (default: `false`).
- `limit` `<number>`: the most pages you want in total. Without it, you get every page that could be read.

The [sitemap parameter](/docs/api/parameters/sitemap#options) explains the patterns. Any [shared option](/docs/sdk/getting-started/options) applies too.

## Examples

At most 100 pages of one section:

<SdkExample mqlCode={{
  url: 'https://microlink.io',
  meta: false,
  sitemap: { include: '/docs/*', limit: 100 }
}}>

```js
const { pages } = await microlink.sitemap('https://microlink.io', {
  include: '/docs/*',
  limit: 100
})
```

</SdkExample>

The site and its subdomains, without the blog:

<SdkExample mqlCode={{
  url: 'https://microlink.io',
  meta: false,
  sitemap: { exclude: '/blog/*', subdomains: true, limit: 50000 }
}}>

```js
const { pages } = await microlink.sitemap('https://microlink.io', {
  exclude: '/blog/*',
  subdomains: true
})
```

</SdkExample>

The pages that changed this month:

<SdkExample mqlCode={{
  url: 'https://microlink.io',
  meta: false,
  sitemap: { limit: 50000 }
}}>

```js
const { pages } = await microlink.sitemap('https://microlink.io')
const month = new Date().toISOString().slice(0, 7)
const changed = pages.filter(({ lastmod }) => lastmod?.startsWith(month))
```

</SdkExample>

It lists what the sitemap says and never opens the pages, so a listed page may be gone. To read each one, pass its `url` to another method, such as [markdown](/docs/sdk/methods/markdown).
