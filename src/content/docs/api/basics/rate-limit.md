---
title: 'Rate limit'
description: 'Understand Microlink API rate limits for free and pro endpoints. Monitor usage via x-rate-limit headers, handle HTTP 429, and scale your quota for high-concurrency.'
---

import {
  FREE_PLAN_REQUEST_TIMEOUT_SECONDS,
  FREE_PLAN_FUNCTION_TIMEOUT_SECONDS,
  FREE_PLAN_MAX_TTL_DAYS
} from 'helpers/plan-timeouts'

import Label from 'components/elements/Label'
import {
  FREE_PLAN_REQUESTS_PER_DAY,
  FREE_PLAN_CONCURRENT_REQUESTS
} from 'helpers/free-tier'
import { PLANS } from 'helpers/pro-plans'

The API quota is the number of requests you can perform during a quantity of time.

Your API quota depends on your plan:

- **free**: {FREE_PLAN_REQUESTS_PER_DAY} <Label display='inline' children='reqs' suffix='/day' />, authenticated or not.
- **paid**: It's based on the plan associated with your [API Key](/docs/api/basics/authentication), starting from 2,000 <Label display='inline' children='reqs' suffix='/month' />.

You can perform HTTP calls as long as you are under your API quota limit.

When you reach the API quota limit, you will experience [429 Too Many Requests](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Status/429), meaning you need to wait until the API quota reset (or upgrade your plan).

When the API quota is reset, you have a fresh start again.

All requests return your current quota on the response:

- `x-rate-limit-limit`: The maximum number of requests permitted in the current window.
- `x-rate-limit-remaining`: The number of requests remaining in the current window.
- `x-rate-limit-reset`: The time at which the window resets, in UTC epoch seconds.

The free endpoint reports the daily window. With an API key the response reports the quota on your key: the free key resets daily, and paid plans reset at the start of the next month in UTC. Keyed numbers are refreshed in the background, so they can lag the live counter by a few minutes.

The free endpoint and the free API key run up to {FREE_PLAN_CONCURRENT_REQUESTS} concurrent requests: per IP address without a key, per key with one. Requests above that limit also get 429, even with quota left, with the [ECONCURRENCY](/docs/api/basics/error-codes#econcurrency) error code: wait a second and retry instead of waiting for the reset.

Paid plans have no per-minute rate limit. Each API key runs a number of requests at once set by its plan, and requests above it get the same 429 `ECONCURRENCY`, with a `Retry-After` header:

| Plan | Requests per month | Concurrent requests |
|------|--------------------|---------------------|
| {PLANS[0].name} | {PLANS[0].reqsPerMonth} | {PLANS[0].concurrency} |
| {PLANS[1].name} | {PLANS[1].reqsPerMonth} | {PLANS[1].concurrency} |
| {PLANS[2].name} | {PLANS[2].reqsPerMonth} | {PLANS[2].concurrency} |
| {PLANS[3].name} | {PLANS[3].reqsPerMonth} | {PLANS[3].concurrency} |
| {PLANS[4].name} | {PLANS[4].reqsPerMonth} | {PLANS[4].concurrency} |

Enterprise limits are custom. Any other paid plan gets the limit that matches its monthly volume.

A [detached](/docs/api/parameters/detach) request counts twice: the first request and the repeat that answers with the result. The repeats in between are answered at the edge and do not count. Its background run does not count, and does not take one of your concurrent requests.

A [sitemap](/docs/api/parameters/sitemap) call counts as one request, whatever the number of pages it returns. Each call with a `cursor` is another request.

A [crawl](/docs/api/parameters/crawl) counts one request for the call that starts it, one for each page it requests, failed pages included, and one for each call that reads its progress or its pages. A page that is already in the cache at the edge is free, except in a crawl with [depth](/docs/api/parameters/crawl#depth), where every page counts. All your crawls together use at most half of your concurrent requests.

If you often reach the daily quota, upgrade from [your dashboard](https://dashboard.microlink.io/subscriptions).

## Time and cache limits

Your plan also sets how long a request and a [function](/docs/api/parameters/function) can run, and how long a response can be cached:

| Plan | Request timeout | Function timeout | Maximum `ttl` |
|------|-----------------|------------------|---------------|
| Free | {FREE_PLAN_REQUEST_TIMEOUT_SECONDS} seconds | {FREE_PLAN_FUNCTION_TIMEOUT_SECONDS} seconds | {FREE_PLAN_MAX_TTL_DAYS} days |
| {PLANS[0].name} | {PLANS[0].timeout} seconds | {PLANS[0].functionTimeout} seconds | {PLANS[0].maxTtlDays} days |
| {PLANS[1].name} | {PLANS[1].timeout} seconds | {PLANS[1].functionTimeout} seconds | {PLANS[1].maxTtlDays} days |
| {PLANS[2].name} | {PLANS[2].timeout} seconds | {PLANS[2].functionTimeout} seconds | {PLANS[2].maxTtlDays} days |
| {PLANS[3].name} | {PLANS[3].timeout} seconds | {PLANS[3].functionTimeout} seconds | {PLANS[3].maxTtlDays} days |
| {PLANS[4].name} | {PLANS[4].timeout} seconds | {PLANS[4].functionTimeout} seconds | {PLANS[4].maxTtlDays} days |
| Enterprise | Custom | Custom | Custom |

Any other paid plan gets the limits that match its monthly volume.

A request that asks for a longer [ttl](/docs/api/parameters/ttl) than your plan allows, counting [staleTtl](/docs/api/parameters/staleTtl), is refused, and so is a longer [timeout](/docs/api/parameters/timeout) on a paid plan. The error names your plan's maximum and, when a bigger plan allows more, links to the [upgrade page](https://dashboard.microlink.io/subscriptions). Without a paid plan, a longer `timeout` is capped instead. A [detached](/docs/api/parameters/detach) request has its own time limit.
