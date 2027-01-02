---
title: 'crawl'
description: 'Run the same request on every page of a website with one call. The API lists the pages, requests each one in the background, and keeps the results for 24 hours, or for the ttl you start it with.'
---

import { MultiCodeEditorInteractive } from 'components/markdown/MultiCodeEditorInteractive'
import { Type, TypeContainer } from 'components/markdown/Type'
import {
  CACHE_TTL_MAX,
  DEFAULT_TTL_HOURS,
  LONGEST_KEPT_CRAWL
} from 'helpers/plan-timeouts'
import { FREE_PLAN_REQUESTS_PER_DAY } from 'helpers/free-tier'

Type: <Type children='<object>'/><br/>
Default: <Type children='false'/>

`crawl` runs the same request on many pages of a site. Send it once with the address of the site, and every other parameter applies to each page: [markdown](/docs/api/parameters/markdown), [data](/docs/api/parameters/data), [screenshot](/docs/api/parameters/screenshot), [pdf](/docs/api/parameters/pdf) or the [metadata](/docs/api/parameters/meta) you get by default.

<MultiCodeEditorInteractive mqlCode={{
    url: 'https://microlink.io',
    crawl: {
      include: '/docs/guides/pdf/*',
      limit: 2
    },
    markdown: true
  }} />

Each page is a request, so [limit](#limit) is required. `crawl` works on every plan, and on the free endpoint without an API key.

The [url](/docs/api/parameters/url) sets how much of the site is read. `https://microlink.io` reads the whole site, and `https://microlink.io/docs` reads only that page and the ones under it.

To get only the addresses of the pages, use [sitemap](/docs/api/parameters/sitemap): it is a single request.

## How it works

1. Send the request with `crawl`. The API lists the pages of the site, as [sitemap](/docs/api/parameters/sitemap#where-the-pages-come-from) does, and answers `202`. If the same crawl already ended and is still kept, the first call answers `200` with its pages, and [no new crawl starts](#when-you-get-an-older-crawl).
2. It requests each page in the background, with your key and your parameters. With [depth](#depth), it also follows their links to find more pages.
3. Wait the seconds in the `Retry-After` header, then send the **same request** again. While the crawl runs, it answers `202` with the progress. Each of these calls [counts as a request](#cost), so asking sooner only costs more.
4. When the crawl ends, the same request answers `200` with the pages. They are [kept for you to read](#how-long-pages-are-kept), and `expiresAt` says until when.

The crawl always runs in the background, so you don't need [detach](/docs/api/parameters/detach). It goes on even if you never come back for it, and there is no way to cancel it.

To get the pages without asking for them, set a [webhook](#webhook).

The [crawl guide](/docs/guides/common/crawl-a-site) goes through a whole crawl with two scripts to copy.

## While it runs

The answer is a `202` with these headers:

```headers{3}
content-type   : application/json; charset=utf-8
cache-control  : private, no-cache, no-store, max-age=0
retry-after    : 30
```

```json
{
  "status": "pending",
  "data": {
    "crawl": {
      "started": true,
      "total": 50,
      "completed": 18,
      "failed": 1
    }
  }
}
```

- `started`: `true` when the crawl exists. It is `false` when another call is still starting it. Then send the same request again, without [start](#start) set to `false`: until the crawl exists, such a call answers [ECRAWLNOTFOUND](/docs/api/basics/error-codes#ecrawlnotfound).
- `total`: how many pages it is going to request, or `null` while it is still listing them. With [depth](#depth), it grows while the crawl runs.
- `completed`: how many pages succeeded so far.
- `failed`: how many pages ended with an error so far. `completed` and `failed` together are the finished pages.

`Retry-After` is 5 seconds for a crawl of up to 10 pages, during its first 30 seconds. Otherwise it is a tenth of the time the crawl has been running, from 30 seconds to 15 minutes, also while `total` is `null`. It is never more than half of the [ttl](/docs/api/parameters/ttl) the crawl started with. Read it from each answer instead of using a fixed wait.

From JavaScript, the [crawl method](/docs/sdk/methods/crawl) of the SDK waits and asks for you.

## When it ends

The answer is a `200`. This one shows 2 of its 50 pages:

```json
{
  "status": "success",
  "data": {
    "crawl": {
      "total": 50,
      "completed": 49,
      "failed": 1,
      "stopped": null,
      "pages": [
        {
          "url": "https://example.com/guides/install",
          "statusCode": 200,
          "data": { "title": "Install", "markdown": "# Install\n…" },
          "error": null
        },
        {
          "url": "https://example.com/guides/old",
          "statusCode": 404,
          "data": null,
          "error": { "code": "ENOTFOUND", "message": "The page answered 404" }
        }
      ],
      "cursor": null,
      "errors": [],
      "truncated": false,
      "disallowed": 0,
      "endedAt": "2027-01-14T10:20:00.000Z",
      "expiresAt": "2027-01-15T10:20:00.000Z"
    }
  }
}
```

- `total`, `completed` and `failed`: the same counts as before.
- `stopped`: `null` when it went through every page, or [why it stopped](#when-a-crawl-stops) before.
- `pages`: the pages, sorted by URL. With [depth](#depth), they are sorted by round first.
  - `url`: the address of the page.
  - `statusCode`: the HTTP status the page answered, or `null` when there is none.
  - `data`: what the same request for that page alone returns in `data`, or `null` when it failed.
  - `error`: why the page failed, as a `code` and a `message`, or `null`.
- `cursor`: the value to send to [get the next pages](#get-every-page), or `null` when there are no more.
- `errors`: what could not be read while it [listed the pages](#when-pages-are-missing). It is empty when everything was read.
- `truncated`: `true` when the site has, or may have, pages that the crawl did not list, because of your `limit`, because the listing stopped early, because `errors` has an entry, or because no sitemap could be read. With [depth](#depth), a site without a sitemap doesn't set it, and a link that was left out does.
- `disallowed`: how many of the pages it found `robots.txt` does not allow. They are not in `total`.
- `endedAt`: when the crawl ended.
- `expiresAt`: [when the pages are deleted](#how-long-pages-are-kept).

When the first call finds that there is no page to request, it answers this `200` at once, with a `total` of 0, and `endedAt` and `expiresAt` are `null`. If `disallowed` is over 0, `robots.txt` is the reason.

### Failed pages

A page that fails never fails the crawl. It is listed with its `error`:

| Code | What happened |
|------|---------------|
| `ENOTFOUND` | The page answered 404 or 410 |
| `ESTATUS` | The page answered another error status |
| `ENOANSWER` | The request for the page got no answer |
| `ETOOLARGE` | The result of the page is over 8 MB |
| [ELOST](/docs/api/basics/error-codes#elost) | The result was lost, and the page is not requested again because that could count it twice |
| [ECRAWLFAILED](/docs/api/basics/error-codes#ecrawlfailed) | The crawl ended before the page had a result |

Any other `code` is the one that page would get as a request of its own, such as [ETIMEOUT](/docs/api/basics/error-codes#etimeout). See the [error codes](/docs/api/basics/error-codes).

A failed page is not tried again. To try it, send a normal request with its `url`.

### When a crawl stops

`stopped` says why a crawl did not go through every page:

| Value | Why | The pages without a result |
|-------|-----|----------------------------|
| `quota` | Your requests [ran out](#when-your-requests-run-out) | Left out of `pages` |
| `time` | It ran for 24 hours | In `pages`, failed with `ECRAWLFAILED` |
| `error` | It could not go on | In `pages`, failed with `ECRAWLFAILED` |

A crawl that stopped doesn't go on later. To get the other pages, start another one.

### When pages are missing

`errors` says which part of the site could not be read while the pages were listed, each with a `url`, a `code` and a `message`:

```json
[
  {
    "url": "https://example.com/sitemap-old.xml",
    "code": "ESTATUS",
    "message": "The sitemap answered 404"
  }
]
```

The codes are the [ones of sitemap](/docs/api/parameters/sitemap#error-codes). These two mean that pages were left out:

- `EROBOTS`: `robots.txt` did not answer, answered a 5xx, or could not be read in time. The crawl can't tell which pages it may request, so it requests none of that host.
- `ECRAWLPAGES`: the crawl stopped listing before the end of the site.

The crawl follows the rules of `robots.txt` for `Microlink`, or the ones for `*` when there are none. A `robots.txt` that answers a 4xx, such as 403, 404 or 429, allows every page.

When no sitemap can be read, the crawl requests only the pages linked from the `url` you send. `truncated` is then `true`, because the site may have more pages. To go on from those pages to the ones they link to, set [depth](#depth) to 2 or more. A missing sitemap then doesn't set `truncated`.

To know how many pages a site has, use [sitemap](/docs/api/parameters/sitemap).

## Options

In a raw URL, write each option with a dot, such as `crawl.limit=100`.

### limit

Type: <Type children='<number>'/>

Required. The most pages the crawl requests, from 1 to 10,000. Pages are taken in the order of their URL, so use [include](#include) to choose which ones. With [depth](#depth), the listed pages come first, then the ones found in their links.

It is not the same as in [sitemap](/docs/api/parameters/sitemap), where `limit` is for one answer and `total` counts every page that matches. Here `limit` is for the whole crawl, and `total` counts the pages it found up to that number. To get fewer pages in each answer, use [pageSize](#pagesize).

### depth

Type: <Type children='<number>'/>

How many links away from the start the crawl goes, a whole number from 1 to 5. Without it, the crawl requests only the pages it lists, and it doesn't follow their links.

Use it when a site has no sitemap, or when the sitemap leaves pages out. This site has none, and its list of books goes on for many pages. Each one links to the next, so with a `depth` of 2 the crawl gets to the third:

<MultiCodeEditorInteractive mqlCode={{
    url: 'https://books.toscrape.com',
    crawl: {
      include: '/catalogue/page-*',
      limit: 50,
      depth: 2
    },
    markdown: true
  }} />

Use an API key for this one: its 4 pages and the calls that read them are more requests than the free endpoint gives in a day.

The home page of that site has more than 50 links, so without `include` the crawl would reach its `limit` before it got to the third page.

It starts from the page at [url](/docs/api/parameters/url) and the pages that [sitemap](/docs/api/parameters/sitemap#where-the-pages-come-from) lists. Then it follows the links on the same site that `robots.txt` allows and that [include](#include) and [exclude](#exclude) want. When `url` has a path, it follows only links to that page and the ones under it. The page at `url` is requested even when those patterns leave it out, because its links are the way in. A sitemap file as the `url` is not a page: the crawl reads no links from it, and doesn't limit the links to a path.

On a site with no sitemap, a `depth` of 1 reaches only the links of the page at `url`. To go further, set it to 2 or more.

It ends when it has `limit` pages, when it is `depth` links away from the start, or when no page adds a new link.

- **The total grows.** While the crawl runs, `total` counts the pages found so far. It is final only in the `200`, which has `endedAt`.
- **Pages left out.** `truncated` is `true` when your `limit`, or a limit of ours, left a link out, when the links of a page were lost, or when the crawl [stopped](#when-a-crawl-stops) before it followed them all. It is never `true` because of `depth`: pages farther away are the ones you chose not to get.
- **Order.** The crawl goes in rounds: first the start, then links found in the pages before. `pages` is sorted by round, then by how many links away each page is, then by URL. The page at `url` comes first. Another crawl of a site that didn't change has the same pages in the same order, except when your requests run out in the middle of a round.
- **Price.** Each page is 1 request, and its links cost nothing more. A page that an ordinary request left in the [cache](/docs/api/basics/cache) is read again, so it counts.
- **Endless addresses.** Some sites make new addresses without end. The crawl limits how many similar ones it takes, but when they look exactly like the sections of the site, they can still take most of `limit`. Leave them out with `exclude`.

### include

Type: <TypeContainer><Type children='<string>'/> | <Type children='<string[]>'/></TypeContainer>

Requests only the pages whose path matches. A pattern starts with `/`, and `*` matches any text. Without `*`, it matches that path only.

Send up to 20 patterns, and a page is requested when it matches any of them. In a raw URL, repeat the parameter:

```bash
curl -G https://api.microlink.io \
  -d url=https://microlink.io \
  -d 'crawl.include=/docs/guides/*' \
  -d 'crawl.include=/blog/*' \
  -d 'crawl.exclude=/docs/guides/search/*' \
  -d crawl.limit=2
```

### exclude

Type: <TypeContainer><Type children='<string>'/> | <Type children='<string[]>'/></TypeContainer>

Leaves out the pages whose path matches, with the same patterns as [include](#include). A page that matches both is left out.

### pageSize

Type: <Type children='<number>'/>

The most pages in one answer, from 1 to 10,000. Without it, an answer has as many pages as fit in about 8 MB. It changes how you read the crawl, not which pages it requests, so it can be different in each call. A page is never split between two answers.

### cursor

Type: <Type children='<string>'/>

The `cursor` of the previous answer, exactly as you got it. The answer has the pages after the last one you received. A call with a `cursor` never starts a crawl. It reads only the crawl that returned it: once that crawl expires, it answers [ECRAWLNOTFOUND](/docs/api/basics/error-codes#ecrawlnotfound), also when the same crawl ran again. Then read the new one from its first page.

### start

Type: <Type children='<boolean>'/><br/>
Default: <Type children='true'/>

Set it to <Type children='false'/> to read a crawl without ever starting one. Send it with the same parameters that started the crawl, because they [say which one to read](#what-makes-a-crawl-the-same). It is safe as soon as an answer has `started` set to `true`. When there is none to read, the call answers [ECRAWLNOTFOUND](/docs/api/basics/error-codes#ecrawlnotfound).

Without it, a call that arrives after the pages expire starts a new crawl, and pays for every page again.

## Get every page

An answer stops at about 8 MB, or at your [pageSize](#pagesize), and returns a `cursor`. Send the same request with it to read the next pages, until it is `null`.

From JavaScript, the [crawl method](/docs/sdk/methods/crawl) of the SDK does it for you. In Python, this waits for the crawl to end, then reads every page:

```python
import os
import time

import requests

headers = {"x-api-key": os.environ["MICROLINK_API_KEY"]}
params = {
    "url": "https://microlink.io",
    "crawl.include": "/docs/guides/pdf/*",
    "crawl.limit": 2,
    "markdown": "true"
}

def is_busy(response):
    if response.status_code == 429:
        return response.json().get("code") == "ECONCURRENCY"
    return response.status_code == 503

def ask(params):
    while True:
        response = requests.get(
            "https://pro.microlink.io", params=params, headers=headers
        )
        if response.status_code == 202:
            if response.json()["data"]["crawl"]["started"]:
                params["crawl.start"] = "false"
        elif not is_busy(response):
            response.raise_for_status()
            return response.json()["data"]["crawl"]
        time.sleep(int(response.headers.get("retry-after", 30)))

pages = []

while True:
    crawl = ask(params)
    pages += crawl["pages"]
    if crawl["cursor"] is None:
        break
    params["crawl.cursor"] = crawl["cursor"]

print(crawl["completed"], "completed,", crawl["failed"], "failed")
if crawl["stopped"]:
    print("Stopped:", crawl["stopped"])
for page in pages:
    print(page["url"], page["error"]["code"] if page["error"] else "ok")
```

Once the crawl exists, the loop sends [start](#start) as `false`, so it can never start and pay for a second one.

The loop also waits when the API is briefly unavailable (any 503). Two errors mean that you can send the request again after the seconds in `Retry-After`: [ECRAWLQUEUE](/docs/api/basics/error-codes#ecrawlqueue), when the crawl could not be started or read, and [ECONCURRENCY](/docs/api/basics/error-codes#econcurrency), when your plan is already running all the requests it can.

## Webhook

Set [detach.webhook](/docs/api/parameters/detach/webhook), and the API posts the answer to that URL when the crawl ends:

<MultiCodeEditorInteractive mqlCode={{
    url: 'https://microlink.io',
    crawl: {
      include: '/docs/guides/pdf/*',
      limit: 2
    },
    detach: { webhook: 'https://example.com/microlink' }
  }} />

The body is the same as the [final answer](#when-it-ends), up to about 8 MB. When its `cursor` is not `null`, send the request with it to read the rest. Read it before the crawl [expires](#how-long-pages-are-kept): the delivery doesn't move that date. Check the signature and answer the delivery [as with detach](/docs/api/parameters/detach#webhook).

- It needs an [API key](/docs/api/basics/authentication), which signs the delivery.
- Send it in the first call. While the crawl runs, a call with a webhook it did not start with is rejected. Once it ends, a new webhook is ignored.
- When the first call answers `200`, there is no delivery.

## What makes a crawl the same

The same request reads the crawl that is running or kept. These make it another crawl, and its pages are requested again:

- another `url`, `limit`, `depth`, `include` or `exclude`. The order of the patterns doesn't matter;
- another value of a parameter or [header](/docs/api/parameters/headers) that changes the result of a page, such as [markdown](/docs/api/parameters/markdown), [filter](/docs/api/parameters/filter) or [cacheKey](/docs/api/parameters/cacheKey);
- another API key or, on the free endpoint, another IP address.

A change of `cursor`, `pageSize`, `start`, [timeout](/docs/api/parameters/timeout), [retry](/docs/api/parameters/retry), [ttl](/docs/api/parameters/ttl) or [staleTtl](/docs/api/parameters/staleTtl) reads the same crawl. The `ttl` that counts is the one of the call that started it.

A crawl that started without an API key can't be read with one, nor the other way round. Set the [key](/docs/api/basics/authentication) before the first call.

### How long pages are kept

A crawl is kept for its [ttl](/docs/api/parameters/ttl), as any other response, counted from when it ends. Without one, that is {DEFAULT_TTL_HOURS} hours. For a crawl you read later, send a longer `ttl` in the call that starts it. This one is kept for 2 days:

<MultiCodeEditorInteractive mqlCode={{
    url: 'https://microlink.io',
    crawl: {
      include: '/docs/guides/pdf/*',
      limit: 3
    },
    markdown: true,
    ttl: '2d'
  }} />

- `expiresAt` is the date. Reading the pages, or getting them by [webhook](#webhook), doesn't move it. It is the same when no page succeeded.
- `ttl` needs an [API key](/docs/api/basics/authentication), the free one included. It can be up to the [maximum of your plan](/docs/api/parameters/ttl#plan-limits): {CACHE_TTL_MAX}. A longer one is rejected with [EINVALTTL](/docs/api/basics/error-codes#einvalttl).
- `expiresAt` is never later than {LONGEST_KEPT_CRAWL} after the crawl started. Only a custom plan can have a `ttl` that reaches it.

### When you get an older crawl

While a crawl is kept, the same request returns it instead of starting a new one. So a longer `ttl` also means older pages.

You can tell from the first answer. A new crawl answers `202`, or `200` with a `total` of 0. A `200` with a `total` over 0 is a crawl that started before.

`endedAt` says when that crawl ended, so check it when the age of the pages matters to you. Another `ttl` in this call doesn't change the crawl or its `expiresAt`.

Once a crawl expires, the same request starts a new one. To start one sooner, send a new [cacheKey](/docs/api/parameters/cacheKey), which needs a paid plan.

## Cost

Each of these counts as 1 request:

- the call that starts the crawl;
- each page it requests, also when it fails, except the ones served from the [cache](/docs/api/basics/cache) at the edge. With [depth](#depth), a page that an ordinary request left there counts too;
- each call that reads the progress or the pages, one for each `cursor` included.

With an API key, a call counts whatever it answers, errors included. On the free endpoint, a call that answers [EINVALQUERY](/docs/api/basics/error-codes#einvalquery) or [ECONCURRENCY](/docs/api/basics/error-codes#econcurrency) doesn't count.

A webhook delivery is free, and listing the pages has no cost of its own.

For example, a crawl of 50 pages that you check 3 times takes about 54 requests. With a webhook, it takes about 51.

It can take a few more when your plan is busy. A page that is refused because all your [concurrent requests](/docs/api/basics/rate-limit) are in use is sent again, and both can count.

On the free plan, {FREE_PLAN_REQUESTS_PER_DAY} requests a day are enough for the start, {FREE_PLAN_REQUESTS_PER_DAY - 2} pages and one check.

### When your requests run out

The crawl stops, keeps the pages it has, and sets `stopped` to <Type children="'quota'"/>. The other pages are not in `pages`, so `completed` and `failed` add up to less than `total`.

Reading the crawl takes a request too. Without any left, it answers [429](/docs/api/basics/rate-limit) until your quota resets. The body can have the [ERATE](/docs/api/basics/error-codes#erate) code or only a `message`, so check the status. A 429 with the [ECONCURRENCY](/docs/api/basics/error-codes#econcurrency) code is not about your quota.

The pages may not wait for that reset. The crawl is kept for its [ttl](#how-long-pages-are-kept), {DEFAULT_TTL_HOURS} hours without one, and the requests of a paid plan reset at the start of the next month. When the crawl expires first, the same request starts it again, and every page counts again. A longer `ttl` in the first call gives you more time.

To get the pages without a request, set a [webhook](#webhook) in the first call. The delivery has up to about 8 MB of them, so for a bigger crawl, also set a `limit` that leaves some requests free to read the rest.

## Limits

- Up to 10 pages of a site are requested at once, shared by everyone who crawls that site. All your crawls together use at most half of the [concurrent requests](/docs/api/basics/rate-limit) of your plan, and the other half stays free.
- Each page has the [timeout](/docs/api/parameters/timeout) of a normal request.
- A crawl ends after 24 hours at most. Then `stopped` is <Type children="'time'"/>.
- It lists the pages as sitemap does, so the [limits of sitemap](/docs/api/parameters/sitemap#limits) apply.
- It follows links only with [depth](#depth), up to 5 away from the start, and it doesn't include subdomains.

## Rejected requests

These fail with [EINVALQUERY](/docs/api/basics/error-codes#einvalquery), and nothing is requested:

- A `crawl` without `limit`, or with an option that does not exist.
- A `limit` or a `pageSize` that is not a whole number from 1 to 10,000, or a `start` that is not `true` or `false`.
- A `depth` that is not a whole number from 1 to 5. The message ends in `must be a whole number from 1 to 5`.
- More than 20 patterns in `include` or `exclude`, or a pattern that does not start with `/`, has a `?` or `#`, or is over 2,048 characters.
- A `cursor` that Microlink did not return.
- `crawl` together with [force](/docs/api/parameters/force), [embed](/docs/api/parameters/embed), `stream` or [sitemap](/docs/api/parameters/sitemap).
- `crawl` with [detach](/docs/api/parameters/detach) set to <Type children='false'/>.
- A `url` on `microlink.google`, as [search](/docs/sdk/methods/search) uses: it is not a website. Without an API key, the code is [EINTEGRATION](/docs/api/basics/error-codes#eintegration) instead.
- A webhook without an API key, one that is not a public `https` URL, or another one while the crawl runs.

A call with a `cursor`, or with `start` set to <Type children='false'/>, answers [ECRAWLNOTFOUND](/docs/api/basics/error-codes#ecrawlnotfound) when the crawl never started or its pages expired.

When the site itself can't be listed, the first call answers with that error, and no crawl starts.
