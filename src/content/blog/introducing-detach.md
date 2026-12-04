---
title: 'Introducing detach'
subtitle: 'Queue a request now, collect it later'
description: 'Run any Microlink API request in the background, with 5 minutes for each run. Collect the result by sending it again, or have it posted to your webhook.'
authors:
  - kiko
date: '2026-12-03'
---

import {
  DETACHED_PENDING_EDGE_MINUTES,
  DETACHED_REQUEST_TIMEOUT_MINUTES,
  DETACHED_RETRY_AFTER_SECONDS,
  DETACHED_RESULT_HOURS,
  FREE_PLAN_REQUEST_TIMEOUT_SECONDS,
  PRO_PLAN_REQUEST_TIMEOUT_SECONDS
} from 'helpers/plan-timeouts'
import { MultiCodeEditorInteractive } from 'components/markdown/MultiCodeEditorInteractive'

Starting today, any Microlink API request can run in the background. Add [detach](/docs/api/parameters/detach) to it, and the API queues it and answers at once. Send the same request again later to get the result, or name a webhook and the API posts the result to you.

<MultiCodeEditorInteractive mqlCode={{ url: 'https://microlink.io', screenshot: true, detach: true }} />

**TL;DR**

- `detach` answers `202 {"status":"pending"}` with a `Retry-After` header while the request runs.
- The same request answers with the result once it is done: the normal `200`, or the error it ended with.
- A detached request has **{DETACHED_REQUEST_TIMEOUT_MINUTES} minutes** to finish on every plan, instead of {PRO_PLAN_REQUEST_TIMEOUT_SECONDS} seconds on pro and {FREE_PLAN_REQUEST_TIMEOUT_SECONDS} seconds on free.
- **Polling is free.** A detached request that finishes within {DETACHED_PENDING_EDGE_MINUTES} minutes costs 2 requests, the first one and the one that gets the result, however many times you poll in between.
- **Or skip polling.** With `detach.webhook`, the API posts the result to your URL, signed with your API key, and the request costs 1 request.
- Timeouts and server errors are tried up to 3 times before an error is returned.
- The [SDK](/docs/sdk/getting-started/overview), `mql.detached` in [mql](https://github.com/microlinkhq/microlink/tree/master/packages/mql), the CLI and the MCP server poll for you and resolve with the result.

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

While the request is pending, a repeat is answered at the edge and does not reach your quota.

There is no job id to store. The request is its own id: sending it again while it runs does not queue it twice, and its answer is kept for {DETACHED_RESULT_HOURS} hours for the API key that sent it (or the IP address, on the free endpoint).

## Let the client poll

The [SDK](/docs/sdk/getting-started/overview) does the polling. Add `detach: true` and the call resolves with the same value it would without it:

```js
import createClient from 'microlink.io'

const microlink = createClient({ apiKey: process.env.MICROLINK_API_KEY })

const { url } = await microlink.screenshot('https://example.com', {
  fullPage: true,
  detach: true
})
```

The call waits the `Retry-After` of each `202`, a little longer each time up to 30 seconds, and gives up after an hour with `EDETACHPENDING`. A request that was queued keeps running, so the same call made later picks up its result. One the API could not queue in that hour (`EDETACHQUEUE`) is not running, and the later call queues it.

[mql](https://github.com/microlinkhq/microlink/tree/master/packages/mql) waits the same way with `mql.detached(url, options)`. A plain `mql` call with `detach` sends the request once: it returns the result when it is cached, and the pending answer when it is not. The function client, the CLI and the MCP tools take `detach` like the SDK.

## Or have the result sent to you

Polling is optional.

Pass `detach.webhook` with an `https` URL, and the API posts the result there once the request is done:

<MultiCodeEditorInteractive mqlCode={{ url: 'https://microlink.io', screenshot: true, detach: { webhook: 'https://example.com/microlink' } }} />

The delivery is a JSON `POST` with the body the same request would get once it finishes, and its status in `x-microlink-status-code`. A request that ends in an error is delivered too. It is signed the [Standard Webhooks](https://www.standardwebhooks.com) way with your API key, so there is no secret to set up, and any Standard Webhooks library verifies it:

```js
import { Webhook } from 'standardwebhooks'

const webhook = new Webhook(process.env.MICROLINK_API_KEY, { format: 'raw' })

const payload = webhook.verify(rawBody, headers)
```

A receiver that is down, slow or answers anything but a `2xx` gets the delivery again, a little later each time and after its own `Retry-After`, for up to {DETACHED_RESULT_HOURS} hours. A delivery can arrive twice, so drop a repeated `webhook-id`. If the result is already cached, the first request answers with it and no webhook follows.

The [SDK](/docs/sdk/getting-started/overview), mql and the function client send the request once and stop. Once it is queued, the SDK and the function client resolve `undefined` and `mql.detached` resolves the pending answer. The CLI takes `--detach.webhook=<url>`.

With this change alone, a detached request no longer needs a client that stays around to collect it.

## Five minutes instead of ninety seconds

The time budget starts when the request starts running, not when you send it, and it is the same on every plan: {DETACHED_REQUEST_TIMEOUT_MINUTES} minutes. That covers the whole request: loading the page, rendering it, and building the response. The limits inside it stay the same, such as the time [function](/docs/api/parameters/function) code can run; the [reference](/docs/api/parameters/detach#time-budget) lists them.

When a run ends in a timeout, an unreachable page or a server error, the API tries it again, up to 3 times in all, before it keeps the error. A server that stops in the middle of a run does not lose it either: after a few minutes the request goes back to the queue and another server runs it.

## Bursts become a queue

Detached requests wait in a queue and start when a browser is free. Each server runs only part of its capacity on them, so requests you wait for keep the rest.

For a batch, that changes the failure mode. Thousands of URLs sent together are no longer a race against the clock: once queued, they wait there instead of timing out while they wait.

## Polling is free

A detached request costs 2 requests: the first one and the repeat that gets the result. Every poll in between is answered at the edge, the same way a [cached](/docs/api/basics/cache) response is, and is free of charge. The background run is free too. A request that takes 2 minutes costs 2 requests whether you poll it every {DETACHED_RETRY_AFTER_SECONDS} seconds or every 30. One that runs longer than {DETACHED_PENDING_EDGE_MINUTES} minutes can cost one more for each further {DETACHED_PENDING_EDGE_MINUTES} minutes.

With a webhook there is nothing to poll, so a detached request costs 1 request: the first one. The delivery is never billed.

`detach` works on the free endpoint too, where it takes 2 of the requests of the day. A webhook needs an API key, which signs each delivery. The request belongs to your IP address there, so an [API key](/docs/api/basics/authentication) is the better fit.

## Get started

- The [detach](/docs/api/parameters/detach) reference covers the parameter, the [webhook](/docs/api/parameters/detach#webhook), the time budget and the error codes.
- The [background requests](/docs/guides/common/background-requests) guide polls from the shell or your own loop, and runs many URLs at once.
