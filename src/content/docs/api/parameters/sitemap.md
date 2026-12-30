---
title: 'sitemap'
description: 'List the pages of a website as JSON, with last change dates when the site gives them. Filter by path, include subdomains, and follow a cursor on large sites.'
---

import { MultiCodeEditorInteractive } from 'components/markdown/MultiCodeEditorInteractive'
import { Type, TypeContainer } from 'components/markdown/Type'

Type: <TypeContainer><Type children='<boolean>'/> | <Type children='<object>'/></TypeContainer><br/>
Default: <Type children='false'/>

It lists the pages of a site, even when the site has no sitemap file, so you can map a website before you extract, audit or migrate it. To run a request on each of those pages, use [crawl](/docs/api/parameters/crawl).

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

- `source`: [where the pages come from](#where-the-pages-come-from). It is `links` when no sitemap could be read and the pages are only the links of the page you sent, and `sitemap` otherwise, even when `errors` says that a sitemap failed. An answer cached before this field existed doesn't have it.
- `total`: how many pages match your filters, not only the ones in this answer. It can change between calls, because a live site can answer each one differently.
- `pages`: the pages in this answer, sorted by URL.
  - `url`: the full URL of the page.
  - `lastmod`: when the page last changed, copied from the sitemap as the site wrote it. It is `null` when the site gives no date.
- `cursor`: the value to send to get the next pages, or `null` when there are no more.
- `errors`: what could not be read, each with a `url`, a `code` and a `message`. It is empty when everything was read.

A sitemap that cannot be read does not fail the request. The answer has the pages of the others, and the list may be incomplete:

```json
{
  "errors": [
    {
      "url": "https://example.com/sitemap-old.xml",
      "code": "ESTATUS",
      "message": "The sitemap answered 404"
    },
    {
      "url": "https://example.com",
      "code": "EMAXFILES",
      "message": "Only 500 sitemaps are read per request. Not read: 120"
    }
  ]
}
```

It has up to 100 entries, and no `code` is left out of them. Some entries are counts, with the `url` you sent, and they are listed whenever they apply:

- `The sitemap answered an error status. Not listed: 40`: one for each `code` of the entries that did not fit in the 100.
- `Some sitemap addresses are not valid. Not listed: 30`: more invalid addresses than fit in the list.
- `Only 500 sitemaps are read per request. Not read: 120`: the site has more sitemaps than one request reads.

A count that ends in `or more` was cut by the time of the request.

### Error codes

Read the `code` in your program. The `message` is for people, and it can change.

| Code | What happened |
|------|---------------|
| `ETIMEOUT` | A sitemap was not read in time |
| `EROBOTSTIMEOUT` | `robots.txt` was not read in time |
| `ELINKSTIMEOUT` | The links of the page were not all read in time |
| `ECOUNTTIMEOUT` | The pages were not all counted in time, so `total` can be low |
| `ESTATUS` | A sitemap answered with an error status |
| `ENETWORK` | A sitemap did not answer, or the answer broke |
| `EBLOCKED` | The site blocked the request for a sitemap |
| `EROBOTSBLOCKED` | The site blocked the request for `robots.txt` |
| `EROBOTS` | `robots.txt` could not be read |
| `ENOTSITEMAP` | The file is not a sitemap |
| `EINVALXML` | The sitemap is not valid XML |
| `EINVALGZIP` | The sitemap is not valid gzip |
| `ECUTOFF` | The sitemap ends before it is complete |
| `EEMPTY` | The sitemap is empty |
| `EINVALADDRESS` | A sitemap address is not valid |
| `EREDIRECT` | The redirect of a sitemap was refused |
| `EPRIVATEADDRESS` | A sitemap is on a private address |
| `EMOVED` | The address redirects to another site, so send that one as `url` |
| `EBASELENGTH` | The base address of the page is too long to read its relative links |
| `EMAXFILES` | The site has more than 500 sitemaps |
| `EMAXDEPTH` | A sitemap is more than 5 indexes deep |
| `EMAXSIZE` | A sitemap is over 50 MB |
| `EMAXTOTALSIZE` | The sitemaps are over 4 GB together |
| `EROBOTSSIZE` | `robots.txt` is over 512,000 bytes |
| `EMAXCOUNT` | The count of pages stopped at 10,000,000 |

## Where the pages come from

It stops at the first of these that gives a sitemap:

1. The sitemaps named in `robots.txt`.
2. `/sitemap.xml`, then `/sitemap-index.xml`.

When there is none, or none of the files named in `robots.txt` can be read, it collects the links on the page you send as [url](/docs/api/parameters/url), if the request still has time. Then `source` is `links`, and the site may have more pages, even when `errors` is empty.

The `url` also sets how much of the site is listed. `https://microlink.io` lists the whole site, and `https://microlink.io/docs` lists only that page and the ones under it. When the `url` is a sitemap file, ending in `.xml`, `.txt`, `.xml.gz` or `.txt.gz`, only that sitemap is read.

### Blocked sites

Some sites block requests that come from a server. With the API key of a paid plan, a `robots.txt` or a sitemap that is blocked (a 403, a 429 or a bot wall) is read again through a proxy. There is nothing to set, and the call still counts as 1 request.

Without a key, or with the free one, that file stays in `errors`, and the list can be only the links of the page. Then `source` is `links`.

- **The limit**: a request reads up to 25 blocked files this way, and fewer on a site that is harder to open. The others stay in `errors`, and so does a file that the proxy can't open.
- **How to tell**: the `x-fetch-mode` response header ends in <Type children="'-proxy'"/> when a file was read through the proxy.

On a site with more blocked files than that, each call can read different ones. A list that follows the `cursor` may then miss pages.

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

def is_partial(sitemap, highest):
    return sitemap["total"] < highest / 2 or any(
        error["code"].endswith("TIMEOUT") for error in sitemap["errors"]
    )

def completeness(sitemap):
    return sitemap["total"], -len(sitemap["errors"])

def read(params, highest):
    first = ask(params)
    if not is_partial(first, highest):
        return first
    again = ask({**params, "force": "true"})
    if not is_partial(again, max(highest, first["total"])):
        return again
    return max(first, again, key=completeness)

params = {
    "url": "https://microlink.io",
    "sitemap.include": "/docs/*",
    "sitemap.limit": 50000
}
pages = []
errors = {}
highest = 0

while True:
    sitemap = read(params, highest)
    highest = max(highest, sitemap["total"])
    pages += sitemap["pages"]
    for error in sitemap["errors"]:
        errors[error["url"], error["message"]] = error
    if sitemap["cursor"] is None:
        break
    params["sitemap.cursor"] = sitemap["cursor"]

print(len(pages), "of", highest, "pages")
for error in errors.values():
    print(error["url"], error["message"])
```

Keep the same `url`, `include`, `exclude` and `subdomains` in every call. If they change, the list can miss pages.

Each answer has its own `errors`, so a sitemap that fails is listed again in every call. Keep one for each `url` and `message`, as the example does.

When the loop ends with fewer pages than the highest `total`, either the site changed between calls, by a few pages, or it stopped answering part way, even if `errors` is empty. In the second case, run it again later.

From JavaScript, the [sitemap method](/docs/sdk/methods/sitemap) of the SDK follows the cursor for you.

### Partial answers

A request can run out of time, or the site can block it, before it reads every sitemap. The answer still succeeds, and it is partial when one of these is true:

- `errors` has a `code` that ends in `TIMEOUT`.
- You are following a `cursor`, and `total` is under half of the highest one you got. A live site moves it by a few percent, so a bigger drop means that the site blocked or failed the request.

The `cursor` of that answer can skip the pages of the sitemaps it did not read. Send the same request again before you follow it, with [force](/docs/api/parameters/force) set to <Type children='true'/>, because the partial answer can be cached. If the second answer is not partial, keep it, even when its `total` is slightly lower. A `total` under half of the first one means that the site blocked it. If both are partial, keep the one with the higher `total`, or with fewer `errors` when both have the same.

If the second answer is partial too, the site is blocking the requests or is too slow for the [timeout](/docs/api/parameters/timeout) of your plan. You can go on with the cursor, but the list may miss pages.

A sitemap that answers with an error such as 503 leaves its pages out too, and a later request may read it. A repeat does not change a 404, or the count of a site with more than 500 sitemaps.

## Rejected requests

These fail with [EINVALQUERY](/docs/api/basics/error-codes#einvalquery):

- A `sitemap` that is not `true`, `false` or a set of options, or an option that does not exist.
- A `limit` that is not a whole number from 1 to 50,000.
- A `subdomains` that is not `true` or `false`.
- More than 20 patterns in `include` or `exclude`, or a pattern that does not start with `/`, has a `?` or `#`, or is over 2,048 characters.
- A `cursor` that Microlink did not return, or that belongs to another site.

## Limits

- It lists what the sitemap says and never opens the pages, so a listed page may be gone.
- One request reads up to 500 sitemap files, index files included. On a site with more, it always reads the same first 500, and no `cursor` reaches the pages of the rest. To list one of those, find its address in `robots.txt` or in the sitemap index, and send it as the `url`. It works for a `.xml` or `.txt` file on the same host as the pages.
- A sitemap can be up to 50 MB uncompressed, and up to 5 indexes deep.
- An answer stops at about 8 MB, even below the `limit`, and returns a `cursor`.

## Cost and speed

A call counts as 1 request, whatever the number of pages. Each call with a `cursor` is another one, so a high `limit` spends fewer. A repeat with [force](/docs/api/parameters/force) counts too. See [rate limit](/docs/api/basics/rate-limit).

Most sites answer in a few seconds. A very large one can use the whole [timeout](/docs/api/parameters/timeout) of your plan.

The metadata of the page is left out, which keeps the request fast. Set [meta](/docs/api/parameters/meta) to <Type children='true'/> to get it too.
