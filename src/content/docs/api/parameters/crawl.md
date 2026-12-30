---
title: 'crawl'
description: 'Run the same request on every page of a website with one call. The API lists the pages, requests each one in the background, and keeps the results for 24 hours.'
---

import { MultiCodeEditorInteractive } from 'components/markdown/MultiCodeEditorInteractive'
import { Type, TypeContainer } from 'components/markdown/Type'
import { DETACHED_RESULT_HOURS } from 'helpers/plan-timeouts'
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

1. Send the request with `crawl`. The API lists the pages of the site, as [sitemap](/docs/api/parameters/sitemap#where-the-pages-come-from) does, and answers `202`.
2. It requests each page in the background, with your key and your parameters.
3. Wait the seconds in the `Retry-After` header, then send the **same request** again. While the crawl runs, it answers `202` with the progress. Each of these calls [counts as a request](#cost), so asking sooner only costs more.
4. When the crawl ends, the same request answers `200` with the pages. They are kept for {DETACHED_RESULT_HOURS} hours, and `expiresAt` says until when.

The crawl always runs in the background, so you don't need [detach](/docs/api/parameters/detach). It goes on even if you never come back for it, and there is no way to cancel it.

To get the pages without asking for them, set a [webhook](#webhook).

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
      "total": 50,
      "completed": 18,
      "failed": 1
    }
  }
}
```

- `total`: how many pages it is going to request, or `null` while it is still listing them.
- `completed`: how many pages succeeded so far.
- `failed`: how many pages ended with an error so far.

`Retry-After` is 30 seconds at first. It grows with the crawl, to a tenth of the time it has been running, up to 15 minutes.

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
          "data": { "markdown": "# Install\n…" },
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
      "expiresAt": "2027-01-15T10:24:00.000Z"
    }
  }
}
```

- `total`, `completed` and `failed`: the same counts as before.
- `stopped`: <Type children="'quota'"/> when your requests [ran out](#when-your-requests-run-out) before the end, or `null`.
- `pages`: the pages, sorted by URL.
  - `url`: the address of the page.
  - `statusCode`: the HTTP status the page answered, or `null` when there is none.
  - `data`: what the same request for that page alone returns in `data`, or `null` when it failed.
  - `error`: why the page failed, as a `code` and a `message`, or `null`.
- `cursor`: the value to send to [get the next pages](#get-every-page), or `null` when there are no more.
- `errors`: what could not be read while it [listed the pages](#when-pages-are-missing). It is empty when everything was read.
- `expiresAt`: when the pages are deleted.

When the first call finds that there is no page to request, it answers this `200` at once, with a `total` of 0 and an `expiresAt` of `null`.

### Failed pages

A page that fails never fails the crawl. It is listed with its `error`:

| Code | What happened |
|------|---------------|
| `ENOTFOUND` | The page answered 404 or 410 |
| `ESTATUS` | The page answered another error status |
| `ENOANSWER` | The request for the page got no answer |
| `ETOOLARGE` | The result of the page is over 8 MB |
| `ELOST` | The result was lost, and the page is not requested again because that could count it twice |
| `EDETACHFAILED` | The crawl ended before the page had a result |

Any other `code` is the one that page would get as a request of its own, such as [ETIMEOUT](/docs/api/basics/error-codes#etimeout). See the [error codes](/docs/api/basics/error-codes).

A failed page is not tried again. To try it, send a normal request with its `url`.

### When pages are missing

`errors` says which part of the site could not be listed, each with a `url`, a `code` and a `message`:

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

- `EROBOTS`: `robots.txt` could not be read, so the crawl can't tell which pages it may request. It requests none of that host.
- `ECRAWLPAGES`: the crawl stopped listing before the end of the site.

Pages can also be missing with no entry in `errors`:

- `robots.txt` does not allow them. The crawl follows the rules for `Microlink`, or the ones for `*` when there are none, and `total` does not count those pages.
- The site has more pages than your `limit`. When `total` equals `limit`, there may be more. [sitemap](/docs/api/parameters/sitemap) tells you how many there are, in one request.

## Options

In a raw URL, write each option with a dot, such as `crawl.limit=100`.

### limit

Type: <Type children='<number>'/>

Required. The most pages the crawl requests, from 1 to 10,000. Pages are taken in the order of their URL, so use [include](#include) to choose which ones.

It limits the whole crawl. To get fewer pages in each answer, use [pageSize](#pagesize).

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

The most pages in one answer, from 1 to 10,000. Without it, an answer has as many pages as fit in about 8 MB. It changes how you read the crawl, not which pages it requests, so it can be different in each call.

### cursor

Type: <Type children='<string>'/>

The `cursor` of the previous answer, exactly as you got it. The answer has the pages after the last one you received. A call with a `cursor` never starts a crawl.

### start

Type: <Type children='<boolean>'/><br/>
Default: <Type children='true'/>

Set it to <Type children='false'/> to read a crawl without ever starting one. Send it with the same `limit`, `include` and `exclude` that started the crawl, because they say which one to read. When there is none to read, the call answers [ECRAWLNOTFOUND](/docs/api/basics/error-codes#ecrawlnotfound).

Without it, a call that arrives after the pages expire starts a new crawl, and pays for every page again.

## Get every page

An answer stops at about 8 MB, or at your [pageSize](#pagesize), and returns a `cursor`. Send the same request with it to read the next pages, until it is `null`.

This waits for the crawl to end, then reads every page:

```python
import os
import time

import requests

SEND_AGAIN = {"EDETACHQUEUE", "ECONCURRENCY"}

headers = {"x-api-key": os.environ["MICROLINK_API_KEY"]}
params = {
    "url": "https://microlink.io",
    "crawl.include": "/docs/guides/pdf/*",
    "crawl.limit": 2,
    "markdown": "true"
}

def ask(params):
    while True:
        response = requests.get(
            "https://pro.microlink.io", params=params, headers=headers
        )
        body = response.json()
        is_running = response.status_code == 202
        if not is_running and body.get("code") not in SEND_AGAIN:
            response.raise_for_status()
            return body["data"]["crawl"]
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

Two errors mean that you can send the request again: [EDETACHQUEUE](/docs/api/basics/error-codes#edetachqueue), when the crawl could not be started or read, and [ECONCURRENCY](/docs/api/basics/error-codes#econcurrency), when your plan is already running all the requests it can.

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

The body is the same as the [final answer](#when-it-ends), up to about 8 MB. When its `cursor` is not `null`, send the request with it to read the rest. Check the signature and answer the delivery [as with detach](/docs/api/parameters/detach#webhook).

- It needs an [API key](/docs/api/basics/authentication), which signs the delivery.
- Send it in the first call. While the crawl runs, a call with a webhook it did not start with is rejected. Once it ends, a new webhook is ignored.
- Keep it in every call you make while the crawl runs. A crawl that gets stuck goes on when you ask for it, and with a webhook only a call that has it can do that.
- When the first call answers `200`, there is no delivery.

## What makes a crawl the same

The same request reads the crawl that is running or kept. These make it another crawl, and its pages are requested again:

- another `url`, `limit`, `include` or `exclude`, or the same patterns in another order;
- another value of a parameter or [header](/docs/api/parameters/headers) that changes the result of a page, such as [markdown](/docs/api/parameters/markdown), [filter](/docs/api/parameters/filter) or [cacheKey](/docs/api/parameters/cacheKey);
- another API key or, on the free endpoint, another IP address.

A change of `cursor`, `pageSize`, `start`, [timeout](/docs/api/parameters/timeout) or [ttl](/docs/api/parameters/ttl) reads the same crawl.

Once the pages expire, the same request starts a new crawl. To start one sooner, send a new [cacheKey](/docs/api/parameters/cacheKey), which needs a paid plan.

## Cost

Each of these counts as 1 request:

- the call that starts the crawl;
- each page it requests, also when it fails;
- each call that reads the progress or the pages, one for each `cursor` included.

A page that is already in the [cache](/docs/api/basics/cache) at the edge is free, and so is a webhook delivery. Listing the pages has no cost of its own.

For example, a crawl of 50 pages that you check 3 times takes about 54 requests. With a webhook, it takes about 51.

It can take a few more when your plan is busy. A page that is refused because all your [concurrent requests](/docs/api/basics/rate-limit) are in use is sent again, and both can count.

On the free plan, {FREE_PLAN_REQUESTS_PER_DAY} requests a day are enough for the start, {FREE_PLAN_REQUESTS_PER_DAY - 2} pages and one check.

### When your requests run out

The crawl stops, keeps the pages it has, and sets `stopped` to <Type children="'quota'"/>. The other pages are not in `pages`, so `completed` and `failed` add up to less than `total`.

Reading the crawl takes a request too, and without any left it answers [429](/docs/api/basics/rate-limit) until your quota resets. So a crawl that stopped is kept longer: until {DETACHED_RESULT_HOURS} hours after you first read it, or 32 days when you never do.

It doesn't go on when your quota resets. To get the other pages, start another crawl.

A crawl that finishes with your last request is not stopped, so its pages are kept for {DETACHED_RESULT_HOURS} hours only. Set a `limit` that leaves some requests free, or use a [webhook](#webhook).

## Limits

- Up to 10 pages of a site are requested at once, shared by everyone who crawls that site. All your crawls together use at most half of the [concurrent requests](/docs/api/basics/rate-limit) of your plan, and the other half stays free.
- Each page has the [timeout](/docs/api/parameters/timeout) of a normal request.
- A crawl ends after 24 hours at most. The pages without a result fail with `EDETACHFAILED`.
- It reads only the pages that sitemap lists, so the [limits of sitemap](/docs/api/parameters/sitemap#limits) apply. It doesn't follow links from page to page, and it doesn't include subdomains.

## Rejected requests

These fail with [EINVALQUERY](/docs/api/basics/error-codes#einvalquery), and nothing is requested:

- A `crawl` without `limit`, or with an option that does not exist.
- A `limit` or a `pageSize` that is not a whole number from 1 to 10,000, or a `start` that is not `true` or `false`.
- More than 20 patterns in `include` or `exclude`, or a pattern that does not start with `/`, has a `?` or `#`, or is over 2,048 characters.
- A `cursor` that Microlink did not return.
- `crawl` together with [force](/docs/api/parameters/force), [embed](/docs/api/parameters/embed), `stream` or [sitemap](/docs/api/parameters/sitemap).
- `crawl` with [detach](/docs/api/parameters/detach) set to <Type children='false'/>.
- A webhook without an API key, one that is not a public `https` URL, or another one while the crawl runs.

A call with a `cursor`, or with `start` set to <Type children='false'/>, answers [ECRAWLNOTFOUND](/docs/api/basics/error-codes#ecrawlnotfound) when the crawl never started or its pages expired.

When the site itself can't be listed, the first call answers with that error, and no crawl starts.
