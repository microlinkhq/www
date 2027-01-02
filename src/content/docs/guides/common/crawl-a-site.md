---
title: 'Common patterns: Crawl a site'
description: 'Crawl a site from start to end: choose the pages with sitemap, start the crawl, wait for it, read the pages in parts, and receive a signed webhook.'
---

import { FREE_PLAN_REQUESTS_PER_DAY } from 'helpers/free-tier'
import { DETACHED_RESULT_HOURS, UNREAD_CRAWL_DAYS } from 'helpers/plan-timeouts'
import { MultiCodeEditorInteractive } from 'components/markdown/MultiCodeEditorInteractive'

A crawl runs the same request on many pages of a site. You send it once, the API requests each page in the background, and you collect all the results together. This guide goes through a whole crawl, from choosing the pages to receiving the result in a webhook.

The site in the examples is `microlink.io`, and the result is the Markdown of its PDF guides. Each script uses an [API key](/docs/api/basics/authentication), in the `MICROLINK_API_KEY` environment variable.

The whole guide takes about 15 requests, so follow it with a paid plan. The free plan has {FREE_PLAN_REQUESTS_PER_DAY} a day. To try step 3 with it, set `crawl.limit` to 3 and remove `crawl.pageSize`: that is the start, 3 pages and one read, with nothing left for a second check.

## 1. Choose the pages

Each page of a crawl [counts as a request](/docs/api/parameters/crawl#cost), so look at the list before you start. [sitemap](/docs/api/parameters/sitemap) gives it to you:

<MultiCodeEditorInteractive mqlCode={{
    url: 'https://microlink.io',
    sitemap: {
      include: '/docs/guides/pdf/*'
    }
  }} />

It takes a single request, unless the list has more than 10,000 pages. In `data.sitemap`, `total` says how many pages match, and `pages` lists them:

```json
{
  "status": "success",
  "data": {
    "url": "https://microlink.io/",
    "sitemap": {
      "source": "sitemap",
      "total": 6,
      "pages": [
        { "url": "https://microlink.io/docs/guides/pdf/caching-and-performance", "lastmod": "2026-12-03T00:00:00.000Z" },
        { "url": "https://microlink.io/docs/guides/pdf/embedding", "lastmod": "2026-12-03T00:00:00.000Z" },
        { "url": "https://microlink.io/docs/guides/pdf/page-preparation", "lastmod": "2026-12-03T00:00:00.000Z" },
        { "url": "https://microlink.io/docs/guides/pdf/page-size-and-layout", "lastmod": "2026-12-30T00:00:00.000Z" },
        { "url": "https://microlink.io/docs/guides/pdf/private-pages", "lastmod": "2026-12-30T00:00:00.000Z" },
        { "url": "https://microlink.io/docs/guides/pdf/troubleshooting", "lastmod": "2026-12-30T00:00:00.000Z" }
      ],
      "cursor": null,
      "errors": []
    }
  }
}
```

Change the patterns until the list has only what you need:

- `include` keeps the pages whose path matches. `*` matches any text, so `/docs/*` is everything under `/docs/`. Without a `*`, a pattern is one exact path.
- `exclude` leaves pages out, and wins when a page matches both.

Each one takes a pattern or a list of up to 20. In a raw URL, [repeat the parameter](/docs/api/parameters/crawl#include) for each pattern.

A crawl takes the same two options and reads the same list, so the patterns that work here work there. It can still request fewer pages than `total`, because it leaves out the ones that `robots.txt` does not allow.

When a site has no sitemap, the list is only the links of the page you send.

### When the list is not enough

Some sites have no sitemap, and some leave pages out of it. If pages you need are not in the list, add [depth](/docs/api/parameters/crawl#depth) to the crawl of the next step. The crawl then follows the links of each page to find more, up to that number of links away:

- Start with `crawl.depth` set to 1, or to 2 when the site has no sitemap: there, the pages 1 link away are the list you already have. Go up to 5 only if pages are still missing, because another `depth` is another crawl and requests its pages again.
- You can't see the whole list before you start, so `limit` is what keeps the cost under control. Each page found is a request.
- Use `include` and `exclude` to keep the crawl in the sections you want. They choose which links it follows too.

When the list already has every page you need, leave `depth` out. The `total` you saw is then the most pages you pay for.

## 2. Start the crawl

Send the same address and patterns in [crawl](/docs/api/parameters/crawl), with two things more:

- a `limit`, which is required: the most pages the crawl requests. Set it to the `total` you saw, or lower to try it first. Here `exclude` leaves out one of the 6 pages, so it is 5. With `depth`, leave room above that `total`: the page you send is requested too, even when your patterns leave it out, and the listed pages come before the ones found in links. When that takes more than 10,000, narrow the crawl with `include` or `exclude`;
- what you want from each page. Here it is [markdown](/docs/api/parameters/markdown). It can be [data](/docs/api/parameters/data), [screenshot](/docs/api/parameters/screenshot), [pdf](/docs/api/parameters/pdf) or several of them together. [meta](/docs/api/parameters/meta) is `false`, which leaves out the metadata of each page, also from the top of its Markdown.

The script of the next step starts this same crawl. If you are going to use it, don't send this request first: without your API key, or with another one, it is a different crawl, and you pay for its pages twice.

<MultiCodeEditorInteractive mqlCode={{
    url: 'https://microlink.io',
    crawl: {
      include: '/docs/guides/pdf/*',
      exclude: '/docs/guides/pdf/troubleshooting',
      limit: 5
    },
    markdown: true,
    meta: false
  }} />

The first answer is a `202`, and the crawl goes on by itself:

```json
{
  "status": "pending",
  "data": {
    "crawl": { "started": true, "total": 5, "completed": 0, "failed": 0 }
  }
}
```

There is no job id to save. The request is the id: send the same one again, with the same API key, to know how the crawl is going, and later to get its pages. [Some changes](/docs/api/parameters/crawl#what-makes-a-crawl-the-same) make it another crawl, such as a different `limit`, and then every page is requested again.

A crawl can't be cancelled, so check the `limit` before you send it.

## 3. Wait for it, then read the pages

From JavaScript, the [crawl method](/docs/sdk/methods/crawl) of the SDK does this step for you: it waits and returns every page.

This script does the same without the SDK, so you can follow each request or write it in another language. Save it as `crawl.mjs` and run it with `node crawl.mjs`. It has no dependencies:

```js
import { setTimeout } from 'node:timers/promises'

const query = {
  url: 'https://microlink.io',
  'crawl.include': ['/docs/guides/pdf/*'],
  'crawl.exclude': ['/docs/guides/pdf/troubleshooting'],
  'crawl.limit': 5,
  'crawl.pageSize': 2,
  markdown: true,
  meta: false
}

const headers = { 'x-api-key': process.env.MICROLINK_API_KEY }

const toSearch = query =>
  new URLSearchParams(
    Object.entries(query).flatMap(([name, value]) =>
      [value].flat().map(item => [name, item])
    )
  )

const isBusy = (status, body) =>
  status === 503 || (status === 429 && body.code === 'ECONCURRENCY')

const ask = async () => {
  while (true) {
    const response = await fetch(
      `https://pro.microlink.io?${toSearch(query)}`,
      { headers }
    )
    const body = await response.json().catch(() => ({}))
    const { status } = response

    if (status === 200) return body.data.crawl
    if (status !== 202 && !isBusy(status, body)) {
      throw new Error(`${status} ${body.code ?? body.message}`)
    }
    if (status === 202) {
      const { started, total, completed, failed } = body.data.crawl
      if (started) query['crawl.start'] = false
      console.log(`${completed + failed} of ${total ?? '?'} pages`)
    }

    const seconds = Number(response.headers.get('retry-after')) || 30
    await setTimeout(seconds * 1000)
  }
}

const pages = []
let crawl

do {
  crawl = await ask()
  pages.push(...crawl.pages)
  query['crawl.cursor'] = crawl.cursor
} while (crawl.cursor)

const summary = ({ markdown, ...data }) =>
  typeof markdown === 'string'
    ? `${markdown.length} characters`
    : Object.keys(data).join(', ')

for (const { url, data, error } of pages) {
  console.log(url, error ? error.code : summary(data))
}
console.log(`${crawl.completed} completed, ${crawl.failed} failed`)
if (crawl.stopped) console.log(`Stopped: ${crawl.stopped}`)
```

It prints the progress, then one line for each page. If you ask for something other than Markdown, the line has the names of the fields:

```text
0 of 5 pages
https://microlink.io/docs/guides/pdf/caching-and-performance 15376 characters
https://microlink.io/docs/guides/pdf/embedding 28546 characters
https://microlink.io/docs/guides/pdf/page-preparation 40557 characters
https://microlink.io/docs/guides/pdf/page-size-and-layout 33548 characters
https://microlink.io/docs/guides/pdf/private-pages 12450 characters
5 completed, 0 failed
```

### Wait as long as it says

While the crawl runs, each answer is a `202` with a `Retry-After` header, and the script waits those seconds. Each check counts as a request, so asking sooner costs more and gets you nothing. The wait [grows with the crawl](/docs/api/parameters/crawl#while-it-runs), so don't replace it with a fixed one.

After the first answer with `started` set to `true`, the script sends `crawl.start=false`. From then on it only reads, so it can't start a second crawl by accident. That lasts while the script runs: run it again after the pages expired, and it starts a new crawl.

### Read it in parts

An answer has as many pages as fit in about 8&nbsp;MB. `crawl.pageSize` makes the parts smaller: here, 2 pages each. While there are more, the answer has a `cursor`. Send it back as `crawl.cursor` to get the next part, until it is `null`. Each part counts as a request, so a small `pageSize` costs more.

### If it runs out of requests

Reading a crawl takes requests too. When there are none left, the script ends with a `429`. What to do depends on what you had read:

- Nothing yet: the pages expire {UNREAD_CRAWL_DAYS} days after the crawl ended. If your quota resets before that, run the script again then. If it resets later, the script starts a new crawl and pays for every page again.
- Some of its parts: the pages last {DETACHED_RESULT_HOURS} hours from the first one you read. After that, the script starts a new crawl and pays for every page again.

When no page succeeded, the crawl lasts only {DETACHED_RESULT_HOURS} hours from its end, whether you read it or not.

To be sure that it only reads, add `'crawl.start': false` to `query` before you run it again.

A crawl that started with a [webhook](#4-get-a-webhook-instead-of-asking) avoids the wait: when it ends, it sends up to about 8&nbsp;MB of pages, with no request.

### Look at each page

A page that fails does not stop the crawl. It comes with `data` set to `null` and an `error` that has a `code`, such as `ENOTFOUND` for a page that answered 404. It is [not tried again](/docs/api/parameters/crawl#failed-pages): send a normal request with its `url` when you want another try.

Save what you need: the pages are [not kept for long](#if-it-runs-out-of-requests).

## 4. Get a webhook instead of asking

A script that waits is fine for a job you run by hand. In a server, let the API tell you.

### Receive it

When the crawl ends, the API sends one `POST` to an address of yours, with the same body you would have read. It is signed with your API key the [Standard Webhooks](https://www.standardwebhooks.com) way, so your server can tell that it comes from us and that nobody changed it. This one checks the signature with the `standardwebhooks` package. Install it with `npm install standardwebhooks`, and save this as `server.mjs`:

```js
import { createServer } from 'node:http'
import { Webhook } from 'standardwebhooks'

const webhook = new Webhook(process.env.MICROLINK_API_KEY, { format: 'raw' })

const MAX_BODY_BYTES = 16_000_000

const readBody = async request => {
  const chunks = []
  let bytes = 0
  for await (const chunk of request) {
    bytes += chunk.length
    if (bytes > MAX_BODY_BYTES) throw new Error('The body is too big')
    chunks.push(chunk)
  }
  return Buffer.concat(chunks).toString()
}

const verify = async request => {
  try {
    return webhook.verify(await readBody(request), request.headers)
  } catch {
    return null
  }
}

const server = createServer(async (request, response) => {
  const payload = await verify(request)
  response.writeHead(payload ? 204 : 401).end()
  if (!payload) return

  const crawl = payload.data?.crawl
  if (!crawl) return console.log(`No crawl in it: ${payload.code}`)

  const { pages, completed, failed, stopped, cursor } = crawl
  console.log(`${completed} completed, ${failed} failed`)
  for (const { url } of pages) console.log(url)
  if (stopped) console.log(`Stopped: ${stopped}`)
  if (cursor) console.log(`More pages at the cursor ${cursor}`)
})

server.listen(3000)
```

It listens on port 3000 of your computer, where the API can't reach it. Deploy it, or put a tunnel with a public `https` address in front of it, before you start the crawl. A new address can take a minute to work. Until it does, the request that starts the crawl answers `400` with the `EINVALQUERY` code, and no crawl starts: send it again.

Three things make it work:

- **Check the body as it came.** The signature is over the exact text, so read the body before anything parses it as JSON.
- **Answer first, work later.** A delivery waits 10 seconds for a `2xx`. Any other answer is [tried again](/docs/api/parameters/detach#webhook) for up to {DETACHED_RESULT_HOURS} hours.
- **Expect it twice.** A delivery can be repeated, always with the same `webhook-id` header. This server doesn't look at it: save the ones you handled and skip those.

### Start the crawl with it

Add your address in [detach.webhook](/docs/api/parameters/detach/webhook) to the request that starts the crawl. Two things to look at before you send it:

- **The address.** Change `https://example.com/microlink` for yours. A crawl keeps the webhook it started with, so with a wrong one there is no delivery, and you have to start another crawl.
- **The API key.** A webhook needs one, so add it to the request. Use the one your server has. The delivery is signed with the key of the request, and with another one your server refuses it.

The crawl of the steps before is already running or kept, so adding a webhook to it gets you an error or the pages, and no delivery. This one has a different `limit`, so it is a new crawl:

<MultiCodeEditorInteractive mqlCode={{
    url: 'https://microlink.io',
    crawl: {
      include: '/docs/guides/pdf/*',
      exclude: '/docs/guides/pdf/troubleshooting',
      limit: 4
    },
    markdown: true,
    meta: false,
    detach: { webhook: 'https://example.com/microlink' }
  }} />

The delivery holds up to about 8&nbsp;MB. When its `cursor` is not `null`, send the same request with it in `crawl.cursor` to read the rest.

When the request answers `200` instead of `202`, there is no delivery: nothing matched, or the same crawl [ended before](/docs/api/parameters/crawl#when-you-get-an-older-crawl) and its pages are in that answer.

## What stops a crawl

A crawl that went through every page has `stopped` set to `null`. These end it before:

| Value | What happened | What to do |
|-----------|---------------|------------|
| `quota` | Your plan ran out of requests | Read the finished pages when your quota resets, [before they expire](#if-it-runs-out-of-requests). A crawl that started with a webhook sends them to it, with no request. |
| `time` | It ran for 24 hours | Split the site in smaller crawls with `include`. |
| `error` | It could not go on | Send a normal request for each page that failed with `ECRAWLFAILED`, or start another crawl with a different `limit` or patterns. |

A stopped crawl does not go on later.

Three more things leave pages out without stopping it:

- **Your `limit`.** `truncated` is `true` when the sitemap has, or may have, pages that were not listed. Pages are taken in the order of their address, so the ones at the end are missing. With [depth](/docs/api/parameters/crawl#depth), the listed pages come first and the ones found in their links after, so those go missing first. Without it, `truncated` is `true` too when no sitemap can be read, because the site may have more pages. With it, it is `true` when a link was left out, and never because of the `depth` you chose.
- **`robots.txt`.** `disallowed` counts the pages it does not allow.
- **A part of the site that could not be read.** `errors` says which one, and why.

## What it costs

A crawl of 5 pages takes about 6 requests with a webhook: the one that starts it and the 5 pages. With the script, it takes one more for each check and for each part it reads. When your plan is busy, a page can count twice.

Pages served from the [edge cache](/docs/api/basics/cache) are free. See [the whole count](/docs/api/parameters/crawl#cost).

## See also

- [crawl](/docs/api/parameters/crawl): every option, every field of the answer and the limits.
- [sitemap](/docs/api/parameters/sitemap): how the pages of a site are found.
- [Background requests](/docs/guides/common/background-requests): one slow request in the background, with `detach`.
