---
title: 'Common patterns: Background requests'
description: 'Run slow or bulk Microlink API requests in the background with detach. Queue a request, poll it with backoff, and process many URLs without timeouts.'
---

import {
  DETACHED_PENDING_EDGE_MINUTES,
  DETACHED_REQUEST_TIMEOUT_MINUTES,
  DETACHED_RETRY_AFTER_SECONDS,
  DETACHED_RESULT_HOURS,
  PAID_REQUEST_TIMEOUT_SPAN
} from 'helpers/plan-timeouts'
import { MultiCodeEditorInteractive } from 'components/markdown/MultiCodeEditorInteractive'

A request you wait for has to finish while the connection is open: {PAID_REQUEST_TIMEOUT_SPAN} seconds on paid plans, depending on the plan. With [detach](/docs/api/parameters/detach), the API queues the request, answers at once, and runs it in the background with up to {DETACHED_REQUEST_TIMEOUT_MINUTES} minutes. You collect the result by sending the same request again.

## When to use it

- **Slow pages.** A page that takes long to load or render, a long [pdf](/docs/api/parameters/pdf), or an [animated screenshot](/docs/api/parameters/screenshot/animated) of a heavy site.
- **Many URLs at once.** Thousands of requests sent together are queued and run as capacity frees up, instead of all competing for it and timing out. A request the API could not queue answers [EDETACHQUEUE](/docs/api/basics/error-codes#edetachqueue), and is sent again like a pending one.
- **Jobs, not page views.** A worker that fills a database or warms a cache can wait for a result. A visitor looking at the page usually cannot, so keep those requests synchronous.

It does not give [function](/docs/api/parameters/function) code more time: the code keeps its own limit. See [time budget](/docs/api/parameters/detach#time-budget) for every limit that stays the same.

## The polling loop

Send the request with `detach`. While it is waiting or running, the API answers `202` with `{ "status": "pending" }` and a `Retry-After` header ({DETACHED_RETRY_AFTER_SECONDS} seconds). Send the same request again after that, and stop at the first answer that is final.

<MultiCodeEditorInteractive mqlCode={{ url: 'https://microlink.io', screenshot: true, detach: true }} />

A good loop does four things:

- it waits longer each time, up to 30 seconds, so a slow request is not asked about every {DETACHED_RETRY_AFTER_SECONDS} seconds;
- it repeats on a `503` with the [EDETACHQUEUE](/docs/api/basics/error-codes#edetachqueue) code too, because that request was not queued yet, and on a `429` with the [ECONCURRENCY](/docs/api/basics/error-codes#econcurrency) code, because too many requests reached the API in the same second;
- it adds a random part, up to half, to each wait, so requests sent together do not all repeat in the same second;
- it gives up after a deadline of about an hour, because a request that keeps failing can take up to about 45 minutes to reach its final error. Giving up does not cancel it: the same request sent later picks up its answer.

[@microlink/mql](https://github.com/microlinkhq/mql) resolves a pending request with `status: 'pending'`, and throws on an error. Product methods on the [SDK](/docs/sdk/getting-started/overview) unwrap `data`, and a pending response has none, so this loop calls `mql`:

```js
import mql from '@microlink/mql'
import { setTimeout } from 'node:timers/promises'

const MAX_WAIT_MS = 30_000
const DEADLINE_MS = 60 * 60_000

const retryAfterMs = headers => (Number(headers['retry-after']) || 5) * 1000

const sendAgain = error =>
  error.code === 'EDETACHQUEUE' ||
  (error.code === 'ECONCURRENCY' && !error.data?.function)

const detached = async (url, opts) => {
  const deadline = Date.now() + DEADLINE_MS
  let wait = 0
  while (Date.now() < deadline) {
    let headers
    try {
      const result = await mql(url, { ...opts, detach: true })
      if (result.status !== 'pending') return result
      headers = Object.fromEntries(result.response.headers)
    } catch (error) {
      if (!sendAgain(error)) throw error
      headers = error.headers ?? {}
    }
    const grown = Math.max(retryAfterMs(headers), wait * 1.5)
    wait = Math.min(grown * (1 + Math.random() / 2), MAX_WAIT_MS)
    await setTimeout(wait)
  }
  throw new Error(`${url} was still pending after ${DEADLINE_MS / 60_000} minutes`)
}

const { data } = await detached('https://microlink.io', {
  apiKey: process.env.MICROLINK_API_KEY,
  screenshot: true
})

console.log(data.screenshot.url)
```

The same loop in a shell, with `curl`:

```bash
url='https://pro.microlink.io/?url=https%3A%2F%2Fmicrolink.io&screenshot&detach'
deadline=$(( $(date +%s) + 3600 ))
wait=0

while [ "$(date +%s)" -lt "$deadline" ]; do
  status=$(curl -s -o response.json -D headers.txt -w '%{http_code}' -H "x-api-key: $MICROLINK_API_KEY" "$url")
  case "$status" in
    202) ;;
    503) grep -q '"EDETACHQUEUE"' response.json || break ;;
    429) grep -q '"ECONCURRENCY"' response.json && ! grep -q '"function"' response.json || break ;;
    *) break ;;
  esac
  retry_after=$(awk 'tolower($1) == "retry-after:" { print $2 + 0 }' headers.txt)
  [ "${retry_after:-0}" -gt 0 ] || retry_after=5
  wait=$(( wait * 3 / 2 ))
  [ "$wait" -lt "$retry_after" ] && wait=$retry_after
  wait=$(( wait + RANDOM % (wait / 2 + 1) ))
  [ "$wait" -gt 30 ] && wait=30
  sleep "$wait"
done

case "$status" in
  200) echo "$status" ;;
  *) echo "$status"; exit 1 ;;
esac
```

Keep every repeat identical to the first request: the same parameters, `detach` included, the same [timeout](/docs/api/parameters/timeout), and the same API key. On the free endpoint the request belongs to your IP address, so send every repeat from the same one. A request without `detach` that is not cached yet runs while you wait.

## Handle the result

The first answer that is not `202`, a `503` `EDETACHQUEUE` or a throttled `429` `ECONCURRENCY` ends the loop:

- `200` is the same response you would get without `detach`.
- A `429` [ERATE](/docs/api/basics/error-codes#erate), `401` or `403` is about your key or quota, not the request. The request keeps running, and its answer waits for you.
- A `429` [ECONCURRENCY](/docs/api/basics/error-codes#econcurrency) whose `data` names `function` is not a throttle: it is the error the request ended with, so the loop stops on it.
- Any other status is the error the request ended with, in the usual [error format](/docs/api/basics/error-codes). `mql` throws, like any other failed request. Some errors carry their own `Retry-After`, such as [EUNREACHABLE](/docs/api/basics/error-codes#eunreachable); the loop still stops there, because repeating the same request returns the same error.

A request that ends in a `408`, `424`, `429` or `5xx` status is tried up to 3 times in all before its error is kept. The answer, a result or an error, stays the answer to that request for {DETACHED_RESULT_HOURS} hours. To run it again sooner, change its [timeout](/docs/api/parameters/timeout) or, on pro, its [cacheKey](/docs/api/parameters/cacheKey).

`mql` retries some answers twice on its own before it throws (`408`, `413`, `500`, `502`, `503`, `504`, `521`, `522` and `524`), and each retry counts as a request.

## Process many URLs

Run one loop per URL with a concurrency limit, and keep the errors next to the results instead of letting the first one stop the batch. With [p-map](https://github.com/sindresorhus/p-map):

```js
import pMap from 'p-map'

const urls = ['https://microlink.io', 'https://github.com', 'https://vercel.com']
const opts = { apiKey: process.env.MICROLINK_API_KEY, screenshot: true }

const results = await pMap(
  urls,
  url => detached(url, opts).then(
    ({ data }) => ({ url, data }),
    error => ({ url, error })
  ),
  { concurrency: 50 }
)
```

Each loop repeats only its own request, so a slow URL does not hold back the others. The limit is for your process: the API answers a pending request at once, whatever its queue looks like. Requests sent together become pending together, so without the random part of the wait their repeats would all arrive in the same second. Some would answer `429` [ECONCURRENCY](/docs/api/basics/error-codes#econcurrency), as do requests over your plan's [concurrent requests](/docs/api/basics/rate-limit). The loop sends those again.

## Keep the cost down

- Repeat the same request. While it is pending, the repeats are answered at the edge and do not count, so a detached request costs 2: the first request and the repeat that gets the result. One that takes over {DETACHED_PENDING_EDGE_MINUTES} minutes costs about one more each {DETACHED_PENDING_EDGE_MINUTES} minutes.
- Send work you know is fast without `detach`: one request, no repeats.
- Use an [API key](/docs/api/basics/authentication). On the free endpoint, a detached request takes 2 of the requests of the day, and it belongs to your IP address.

A successful result is also [cached](/docs/api/basics/cache) like any other response, so once a URL is done, the same request with or without `detach` is served from the cache.

## See also

- [detach](/docs/api/parameters/detach): the parameter reference.
- [Crawl a site](/docs/guides/common/crawl-a-site): the same request on every page of a site.
- [Production patterns](/docs/guides/common/production-patterns): rate limits, endpoints and credentials.
- [Caching patterns](/docs/guides/common/caching): how long results are kept and served.
