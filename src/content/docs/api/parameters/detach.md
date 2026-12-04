---
title: 'detach'
description: 'Queue a request and collect it later. detach answers 202 pending, runs it in the background for 5 minutes, and returns the result when you send it again.'
---

import {
  DETACHED_PENDING_EDGE_MINUTES,
  DETACHED_REQUEST_TIMEOUT_MINUTES,
  DETACHED_RETRY_AFTER_SECONDS,
  DETACHED_RESULT_HOURS,
  FREE_PLAN_FUNCTION_TIMEOUT_SECONDS,
  FREE_PLAN_REQUEST_TIMEOUT_SECONDS,
  PRO_PLAN_FUNCTION_TIMEOUT_SECONDS,
  PRO_PLAN_REQUEST_TIMEOUT_SECONDS
} from 'helpers/plan-timeouts'
import { KEYLESS_REQUESTS_PER_DAY } from 'helpers/free-tier'
import { MultiCodeEditorInteractive } from 'components/markdown/MultiCodeEditorInteractive'
import { Type } from 'components/markdown/Type'

Type: <Type children='<boolean>'/><br/>
Default: <Type children='false'/>

It queues the request over the target [url](/docs/api/parameters/url) instead of holding the connection open until it finishes. The API answers at once, runs the request in the background, and keeps the result for you to collect.

<MultiCodeEditorInteractive mqlCode={{ url: 'https://microlink.io', screenshot: true, detach: true }} />

Use it when a request needs more time than a connection allows, or when you send many requests at once and do not want any of them to time out. It is available on `api.microlink.io` and `pro.microlink.io`.

## How it works

1. Send the request with `detach`. If the result is already cached, you get the normal `200` response right away.
2. Otherwise the request is queued, and the API answers `202` with a `Retry-After` header:

   ```headers{4}
   content-type   : application/json; charset=utf-8
   x-pricing-plan : pro
   cache-control  : private, no-cache, no-store, max-age=0
   retry-after    : 5
   ```

   ```json
   { "status": "pending" }
   ```

3. Wait at least the seconds in `Retry-After` ({DETACHED_RETRY_AFTER_SECONDS}), then send the **same request** again, `detach` included. It answers `202` while the request is still waiting or running.
4. Once it has finished, the same request answers with the final response: the `200` you would get without `detach`, or the error the request ended with. It can still answer `202` for a few seconds after the request finishes.

The request runs and its answer is kept whether or not you come back for it, so a job that only warms the [cache](/docs/api/basics/cache) can be sent once and left.

While you poll, read the answer this way:

- `202`, `503` with the [EDETACHQUEUE](/docs/api/basics/error-codes#edetachqueue) code, or `429` with the [ECONCURRENCY](/docs/api/basics/error-codes#econcurrency) code: send it again. `EDETACHQUEUE` means the request could not be queued yet, and `ECONCURRENCY` that too many requests arrived in the same second. A `429` `ECONCURRENCY` about a [function](/docs/api/parameters/function) (its `data` names `function`) is the outcome of the request, not a reason to repeat.
- `429` with [ERATE](/docs/api/basics/error-codes#erate), `401` or `403`: an answer about your key or quota, not about the request. Its outcome is still kept.
- Anything else is the outcome of the request, even when it carries its own `Retry-After`.

Keep `detach` on every repeat. Without it, a request that is not cached yet runs while you wait, like any other request.

## What makes a request the same

A detached request is identified by three things:

- its [cache](/docs/api/basics/cache) key: the URL and the parameters that change the response, such as `screenshot` or `data`, plus [cacheKey](/docs/api/parameters/cacheKey) when you set one;
- its [timeout](/docs/api/parameters/timeout);
- who sent it: the API key on `pro.microlink.io`, or the IP address on the free endpoint.

Sending the same request again while it is pending does not queue it twice.

While a request is pending, its `202` is kept at the edge for up to {DETACHED_PENDING_EDGE_MINUTES} minutes and is the same for everyone who sends that URL. If someone else's request for the same URL is pending, yours answers `202` too, and it is queued once theirs finishes or that `202` expires. A successful result is [cached](/docs/api/basics/cache) for both of you. Parameters that only shape the answer, such as [ttl](/docs/api/parameters/ttl), [staleTtl](/docs/api/parameters/staleTtl), [filter](/docs/api/parameters/filter) or [embed](/docs/api/parameters/embed), do not make a new request.

## Time budget

A detached request has **{DETACHED_REQUEST_TIMEOUT_MINUTES} minutes** to finish on every plan, counted from the moment it starts running, instead of the {FREE_PLAN_REQUEST_TIMEOUT_SECONDS} seconds (free) or {PRO_PLAN_REQUEST_TIMEOUT_SECONDS} seconds (pro) of a request you wait for. A [timeout](/docs/api/parameters/timeout) sets a shorter one; a longer one is capped at {DETACHED_REQUEST_TIMEOUT_MINUTES} minutes.

The budget covers the whole request: a slow page, a long render, an [animated screenshot](/docs/api/parameters/screenshot/animated). The limits inside it do not grow:

- [function](/docs/api/parameters/function) code still runs at most {PRO_PLAN_FUNCTION_TIMEOUT_SECONDS} seconds on pro and {FREE_PLAN_FUNCTION_TIMEOUT_SECONDS} seconds on free, so a function that navigates several pages does not get more time for it;
- each page load gets under 3 minutes, and each wait for a selector, network idle or a function 75 seconds;
- a [pdf](/docs/api/parameters/pdf) prints in one pass, so a document too large for that answers [EPDFTOOLARGE](/docs/api/basics/error-codes#epdftoolarge).

A request waits in the queue until a server has room for it. A request that keeps failing runs up to 3 times, each with its full budget. The pause between runs is 15 seconds, then 30, or the error's own `Retry-After` when that is longer, up to 15 minutes. Its error can take up to about 45 minutes to be final, so give your polling loop a deadline of about an hour. Giving up does not cancel the request: sending it again later picks up its answer.

## Results and errors

Once the request finishes, its answer is kept for **{DETACHED_RESULT_HOURS} hours** for whoever sent it, and a successful response is also [cached](/docs/api/basics/cache) like any other. During those {DETACHED_RESULT_HOURS} hours the same request returns the same answer, whatever [ttl](/docs/api/parameters/ttl) it sends, and `detach` cannot be combined with [force](/docs/api/parameters/force).

To run it again sooner, make it a new request: a different [timeout](/docs/api/parameters/timeout), or a new [cacheKey](/docs/api/parameters/cacheKey) on pro. You can also send it with `force` and without `detach`: that runs it synchronously, with the normal time limit, and when it succeeds the detached request answers with that result.

A request that ends in a `408`, `424`, `429` or `5xx` status (it ran out of time, the page did not answer, or a server failed) is tried up to 3 times in all before its error is kept. Any other error, such as a PDF too large to print ([EPDFTOOLARGE](/docs/api/basics/error-codes#epdftoolarge)), is kept after the first run. An invalid parameter is never queued: the first request answers with the error. A [function](/docs/api/parameters/function) on the free plan that reaches its concurrency limit ([ECONCURRENCY](/docs/api/basics/error-codes#econcurrency)) is not counted as a failure: it waits in the queue for its turn, for up to {DETACHED_RESULT_HOURS} hours, and then that error is kept.

Errors that only happen with `detach`:

- [EDETACHQUEUE](/docs/api/basics/error-codes#edetachqueue) (`503`): the request could not be queued. Send it again after `Retry-After`.
- [EDETACHFAILED](/docs/api/basics/error-codes#edetachfailed) (`500`): the request did not finish after several attempts.
- [EINVALQUERY](/docs/api/basics/error-codes#einvalquery) (`400`): `detach` was combined with `force`, the URL and headers are too large to queue, or the endpoint does not support it.

## Billing

The first request counts, and so does the repeat that gets the final answer. The repeats in between are answered at the edge from the stored `202` and do not count, and neither does the background run. A request that takes 2 minutes costs 2 requests, however often you repeat it. A request that takes longer costs about one more every {DETACHED_PENDING_EDGE_MINUTES} minutes, each time the stored `202` expires.

A pending answer carries no `x-rate-limit-*` headers, because it is shared by everyone who sends that URL. The final answer has them.

On the free endpoint, where a day is {KEYLESS_REQUESTS_PER_DAY} requests, a detached request takes 2 of them. The request also belongs to your IP address there, so a client whose address changes between repeats (a serverless function, a phone) can queue a new request. Use an [API key](/docs/api/basics/authentication) for detached requests.
