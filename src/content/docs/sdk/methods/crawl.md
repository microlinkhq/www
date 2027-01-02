---
title: 'crawl'
description: 'Run the same request on every page of a website with the Microlink SDK. Await all the pages, or loop over them with for await. It waits for the crawl for you.'
---

import { SdkExample } from 'components/markdown/SdkExample'
import { DEFAULT_TTL_HOURS } from 'helpers/plan-timeouts'

Runs the same request on the pages of a site. The API does the work in the background, and the method waits for it and brings you the pages:

<SdkExample mqlCode={{
  url: 'https://microlink.io',
  crawl: { include: '/docs/guides/pdf/*', limit: 2 },
  meta: false,
  data: { markdown: { attr: 'markdown' } }
}}>

```js
import createClient from 'microlink.io'

const microlink = createClient()

const { pages, completed, failed } = await microlink.crawl(
  'https://microlink.io',
  {
    include: '/docs/guides/pdf/*',
    limit: 2,
    meta: false,
    data: { markdown: { attr: 'markdown' } }
  }
)

console.log(`${completed} pages, ${failed} failed`)
```

</SdkExample>

`limit` is required, because [each page is a request](#how-many-requests-it-spends). It works without an API key. The examples below use the same `microlink` client.

To get only the addresses of the pages, use [sitemap](/docs/sdk/methods/sitemap): it is a single request for most sites.

## The result

- `pages` `<object[]>`: the pages, sorted by URL, or [by how they were found](#follow-the-links-of-the-pages) with `depth`.
  - `url` `<string>`: the address of the page.
  - `statusCode` `<number | null>`: the HTTP status the page answered, or `null` when there is none.
  - `data` `<object | null>`: what the same request for that page alone returns, or `null` when it failed.
  - `error` `<object | null>`: why the page failed, as a `code` and a `message`, or `null`.
- `total` `<number>`: how many pages it found, up to your `limit`.
- `completed` `<number>`: how many pages succeeded.
- `failed` `<number>`: how many pages ended with an error. One failed page never stops the others.
- `stopped` `<string | null>`: `null` when it went through every page, or [why it stopped](/docs/api/parameters/crawl#when-a-crawl-stops) before: `'quota'`, `'time'` or `'error'`.
- `errors` `<object[]>`: what could not be read while it [listed the pages](/docs/api/parameters/crawl#when-pages-are-missing), each with a `url`, a `code` and a `message`.
- `truncated` `<boolean>`: `true` when the site has, or may have, pages that are not in the crawl. With `depth`, it has [other reasons](/docs/api/parameters/crawl#depth).
- `disallowed` `<number>`: how many pages `robots.txt` does not allow. They are not in `total`.
- `endedAt` `<string | null>`: when the crawl ended, or `null` when there was no page to request.
- `expiresAt` `<string | null>`: when the pages are deleted, or `null` when there was no page to request.

## Choose what to get from each page

Any other option goes to the request of each page. By default you get the [metadata](/docs/sdk/methods/metadata). Add your own fields with `data`, which takes the rules of [extract](/docs/sdk/methods/extract), and leave the metadata out with `meta: false`:

<SdkExample mqlCode={{
  url: 'https://microlink.io',
  crawl: { include: '/blog/*', limit: 2 },
  meta: false,
  data: { heading: { selector: 'h1', attr: 'text' } }
}}>

```js
const { pages } = await microlink.crawl('https://microlink.io', {
  include: '/blog/*',
  limit: 2,
  meta: false,
  data: { heading: { selector: 'h1', attr: 'text' } }
})

for (const { url, data, error } of pages) {
  console.log(url, error ? error.code : data.heading)
}
```

</SdkExample>

## Follow the links of the pages

Without `depth`, a crawl requests only the pages that the site lists. Set it, from 1 to 5, when a site has no sitemap or its sitemap leaves pages out. The crawl then follows the links of each page, up to that many links away:

<SdkExample mqlCode={{
  url: 'https://books.toscrape.com',
  crawl: { include: '/catalogue/page-*', limit: 50, depth: 2 },
  meta: false,
  data: { markdown: { attr: 'markdown' } }
}}>

```js
const { pages } = await microlink.crawl('https://books.toscrape.com', {
  include: '/catalogue/page-*',
  limit: 50,
  depth: 2,
  meta: false,
  data: { markdown: { attr: 'markdown' } }
})

for (const { url } of pages) {
  console.log(url)
}
```

</SdkExample>

Use an API key for this one: its 4 pages and the calls that read them are more requests than the free endpoint gives in a day.

This site has no sitemap, and each page of its list of books links to the next, so the crawl gets to the third. On a site like that, a `depth` of 1 reaches only the links of the page at the URL you send. To go further, set it to 2 or more.

The page at that URL comes first, even when `include` or `exclude` leave it out, unless it is a sitemap file. The other pages are sorted by the round of links that found them, then by how many links away they are, then by URL.

You can't know how many pages it will find, so `limit` is what keeps the cost under control. It needs version 2.4.0 or later of `microlink.io`. See [depth](/docs/api/parameters/crawl#depth) for which links it follows and when `truncated` is `true`.

## Show the progress

The pages come when the crawl ends, which can take from seconds to 24 hours. Until then, the object that `crawl` returns says how far it is:

```js
const crawl = microlink.crawl('https://microlink.io', {
  include: '/docs/guides/*',
  limit: 5
})

const timer = setInterval(() => {
  const finished = crawl.completed + crawl.failed
  console.log(`${finished} of ${crawl.total ?? '?'} pages`)
}, 1000)

const { pages } = await crawl.finally(() => clearInterval(timer))
```

`total` is `null` until every page is listed. With `depth`, it grows until the crawl ends, so `completed + failed` can reach it with more pages still to come. The numbers change only when the method checks the crawl, which can be up to 15 minutes apart in a long one.

## Loop over a big crawl

With `for await`, you get the pages one by one after the crawl ends, without keeping all of them in memory:

```js
const crawl = microlink.crawl('https://microlink.io', {
  include: '/docs/guides/*',
  limit: 5
})

for await (const { url, error } of crawl) {
  console.log(url, error ? error.code : 'ok')
}

if (crawl.stopped) {
  console.warn('It ended early:', crawl.stopped)
}

if (crawl.truncated) {
  console.warn('The site may have more pages', crawl.errors)
}
```

The loop ends as usual when pages are missing, so check `crawl` once after it. It has every field of [the result](#the-result) except `pages`.

## Stop and go on later

The crawl runs in the API, not in your program. If your program stops, make the **same call** again: it joins the crawl, or reads its pages if it ended, and no page is requested twice.

The pages are kept for {DEFAULT_TTL_HOURS} hours after the crawl ends, whether you read them or not. To read them later, send a longer [ttl](/docs/api/parameters/ttl), such as `ttl: '2d'`, in the call that starts the crawl. It needs an API key. Until `expiresAt`, the same call gives the same pages, so look at `endedAt` when their age matters to you. After that, the same call starts a new crawl and pays for every page again.

To be sure that a call never starts a crawl, set `start` to `false`. It rejects with [ECRAWLNOTFOUND](/docs/api/basics/error-codes#ecrawlnotfound) when there is none to read:

```js
const { pages } = await microlink.crawl('https://microlink.io', {
  include: '/docs/guides/pdf/*',
  limit: 2,
  start: false
})
```

See [what makes a crawl the same](/docs/api/parameters/crawl#what-makes-a-crawl-the-same).

To stop waiting, pass a `signal`. The call rejects at once, and the crawl goes on:

```js
const { pages } = await microlink.crawl('https://microlink.io', {
  include: '/docs/guides/pdf/*',
  limit: 2,
  signal: AbortSignal.timeout(60_000)
})
```

## Get the pages in a webhook

With `detach.webhook`, the call resolves with `undefined` as soon as the crawl starts, and the API posts the pages to your URL when it ends. It needs an API key:

```js
const microlink = createClient({ apiKey: process.env.MICROLINK_API_KEY })

await microlink.crawl('https://microlink.io', {
  include: '/docs/guides/pdf/*',
  limit: 2,
  detach: { webhook: 'https://example.com/microlink' }
})
```

When the same crawl already ended and is still kept, the call resolves with its pages instead, and nothing is posted.

The delivery has up to about 8 MB of pages. When its `cursor` is not `null`, make the same call without `detach` to read all of them. See [webhook](/docs/api/parameters/crawl#webhook).

Use `await` here. Until the crawl ends, a `for await` loop throws an error with the code `EDETACHED`, because there are no pages to loop over yet.

## How many requests it spends

- The call that starts the crawl is 1 request.
- Each page is 1 request, also when it fails. Without `depth`, a page served from the [cache](/docs/api/basics/cache) at the edge is free. With [depth](#follow-the-links-of-the-pages), every page counts.
- Each check while it waits is 1 request, and so is each answer with pages, which has about 8 MB of them or your `pageSize`.

The method checks only when the API says so: every 5 seconds at the start of a crawl of up to 10 pages, and after a tenth of the time it has been running, from 30 seconds to 15 minutes, for any other. A webhook needs no checks.

See [rate limit](/docs/api/basics/rate-limit) for the requests of each plan.

## When something fails

A lost connection, a busy plan or a server error is tried again, with a longer pause each time. Any other error rejects at once with a [MicrolinkError](/docs/sdk/getting-started/errors). These are its own codes:

| Code | What happened |
|------|---------------|
| [EINVALQUERY](/docs/api/basics/error-codes#einvalquery) | An option is not valid, or `limit` is missing |
| [ECRAWLNOTFOUND](/docs/api/basics/error-codes#ecrawlnotfound) | There is no crawl to read: it never started, or its pages expired |
| [ERATE](/docs/api/basics/error-codes#erate) | Your requests ran out, and a check takes one too. When you have more, make the same call with `start: false` |
| `EDETACHPENDING` | The crawl was still running after 25 hours of waiting. Make the same call later |
| `EDETACHED` | A `for await` loop started a crawl with a [webhook](#get-the-pages-in-a-webhook), or found it running. Use `await` instead |
| `ENOCRAWL` | The API answered without `crawl`, so there are no pages to read |

Once the crawl has started, the method never starts another one by itself, even if the pages expire while it waits.

## Options

- `limit` `<number>`: required. The most pages the crawl requests, from 1 to 10,000.
- `depth` `<number>`: [follows the links](#follow-the-links-of-the-pages) of the pages, up to this many links away, from 1 to 5. Without it, the crawl requests only the listed pages.
- `include` `<string | string[]>`: requests only the pages whose path matches, such as `'/docs/*'`.
- `exclude` `<string | string[]>`: leaves out the pages whose path matches. It wins over `include`.
- `pageSize` `<number>`: the most pages in each answer, from 1 to 10,000. The method reads every answer, so you only need it for smaller ones.
- `start` `<boolean>`: set it to `false` to [only read a crawl](#stop-and-go-on-later) (default: `true`).

The [crawl parameter](/docs/api/parameters/crawl#options) explains each one. Any [shared option](/docs/sdk/getting-started/options) applies too, except `force`, `embed` and `stream`.
