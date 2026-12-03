---
title: 'Introducing detach'
subtitle: 'Queue a request now, collect it later'
description: 'Add detach to any Microlink API request to run it in the background with a 5 minute budget, then collect the result by sending the same request again.'
authors:
  - kiko
date: '2026-12-03'
---

import {
  DETACHED_REQUEST_TIMEOUT_MINUTES,
  DETACHED_RETRY_AFTER_SECONDS,
  DETACHED_RESULT_HOURS,
  FREE_PLAN_REQUEST_TIMEOUT_SECONDS,
  PRO_PLAN_REQUEST_TIMEOUT_SECONDS
} from 'helpers/plan-timeouts'
import { MultiCodeEditorInteractive } from 'components/markdown/MultiCodeEditorInteractive'

Starting today, any Microlink API request can run in the background. Add [detach](/docs/api/parameters/detach) to it, and the API queues it and answers at once. Send the same request again later to get the result.

<MultiCodeEditorInteractive mqlCode={{ url: 'https://microlink.io', screenshot: true, detach: true }} />

**TL;DR**

- `detach` answers `202 {"status":"pending"}` with a `Retry-After` header while the request runs.
- The same request answers with the result once it is done: the normal `200`, or the error it ended with.
- A detached request has **{DETACHED_REQUEST_TIMEOUT_MINUTES} minutes** to finish on every plan, instead of {PRO_PLAN_REQUEST_TIMEOUT_SECONDS} seconds on pro and {FREE_PLAN_REQUEST_TIMEOUT_SECONDS} seconds on free.
- Timeouts and server errors are tried up to 3 times before an error is returned.
- It is a query parameter on `api.microlink.io` and `pro.microlink.io`, so it works with any SDK or integration that can repeat a request.

## A connection is a short deadline

Every API request holds its HTTP connection open until the work is done.

That sets a ceiling on how much work fits in one request: {PRO_PLAN_REQUEST_TIMEOUT_SECONDS} seconds on pro, {FREE_PLAN_REQUEST_TIMEOUT_SECONDS} seconds on free. Most requests finish far below it. A heavy page, a long PDF or an animated screenshot of a slow site can need more, and then the answer is a timeout.

It also makes a burst expensive. When thousands of requests arrive together, all of them wait for a browser at the same time, and the ones that wait longest run out of time before they start.

## One parameter, the same request

A detached request is the request you already send, with `detach` added:

```bash
curl -i -H "x-api-key: $MICROLINK_API_KEY" \
  'https://pro.microlink.io/?url=https%3A%2F%2Fmicrolink.io&screenshot&detach'
```

If the result is cached, you get it right away. Otherwise the request is queued:

```headers{4}
content-type   : application/json; charset=utf-8
x-pricing-plan : pro
cache-control  : private, no-cache, no-store, max-age=0
retry-after    : 5
```

```json
{ "status": "pending" }
```

Wait at least {DETACHED_RETRY_AFTER_SECONDS} seconds and send it again. It answers `202` until the request is done, and then answers with the response you would have got without `detach`.

There is no job id to store and no webhook to expose. The request is its own id: sending it again while it runs does not queue it twice, and its answer is kept for {DETACHED_RESULT_HOURS} hours for the API key that sent it (or the IP address, on the free endpoint).

## Five minutes instead of ninety seconds

The time budget starts when the request starts running, not when you send it, and it is the same on every plan: {DETACHED_REQUEST_TIMEOUT_MINUTES} minutes. That covers the whole request: loading the page, rendering it, and building the response. The limits inside it stay the same, such as the time [function](/docs/api/parameters/function) code can run; the [reference](/docs/api/parameters/detach#time-budget) lists them.

When a run ends in a timeout, an unreachable page or a server error, the API tries it again, up to 3 times in all, before it keeps the error. A server that stops in the middle of a run does not lose it either: after a few minutes the request goes back to the queue and another server runs it.

## Bursts become a queue

Detached requests wait in a queue and start when a browser is free. Each server runs only part of its capacity on them, so requests you wait for keep the rest.

For a batch, that changes the failure mode. Thousands of URLs sent together are no longer a race against the clock: once queued, they wait there instead of timing out while they wait.

## What it costs

Every request counts against your quota, as before. The first request and each repeat count once; the background run does not. `Retry-After` is the shortest wait, not the best one: a request that takes 2 minutes costs about 25 requests when it is repeated every {DETACHED_RETRY_AFTER_SECONDS} seconds, and about 8 when the wait grows up to 30 seconds. The [guide](/docs/guides/common/background-requests) has a loop that does that.

`detach` works on the free endpoint too, but each repeat takes one of the requests of the day, so an [API key](/docs/api/basics/authentication) is the better fit.

## Get started

- The [detach](/docs/api/parameters/detach) reference covers the parameter, the time budget and the error codes.
- The [background requests](/docs/guides/common/background-requests) guide has a polling loop with backoff for JavaScript and the shell, and a pattern for many URLs.
