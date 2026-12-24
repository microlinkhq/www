---
title: 'timeout'
description: 'Define the maximum duration allowed for the API to process a request before timing out. The timeout parameter accepts milliseconds, human-readable durations, or a percentage of your plan budget.'
---

import { PLANS } from 'helpers/pro-plans'

import {
  FREE_PLAN_REQUEST_TIMEOUT_SECONDS,
  PAID_REQUEST_TIMEOUT_SPAN,
  PAID_PLAN_REQUEST_TIMEOUTS,
  DETACHED_REQUEST_TIMEOUT_MINUTES
} from 'helpers/plan-timeouts'
import { MultiCodeEditorInteractive } from 'components/markdown/MultiCodeEditorInteractive'
import { Type, TypeContainer } from 'components/markdown/Type'
import { Figcaption } from 'components/markdown/Figcaption'

Type: <TypeContainer><Type children='<string>'/> | <Type children='<number>'/></TypeContainer><br/>
Default: <Type children={`${FREE_PLAN_REQUEST_TIMEOUT_SECONDS}s`}/> (free) / <Type children={`${PLANS[0].timeout}s`}/> to <Type children={`${PLANS[4].timeout}s`}/> by plan (paid)

It sets the maximum quantity of time allowed for the internal request lifecycle over the target [url](/docs/api/parameters/url).

The default is the maximum time available on your plan. On a paid plan, a `timeout` above that maximum is refused with an error that names it and, when a bigger plan allows more, links to the [upgrade page](https://dashboard.microlink.io/subscriptions). Without a paid plan it is capped at {FREE_PLAN_REQUEST_TIMEOUT_SECONDS} seconds. With `detach`, a request has its own {DETACHED_REQUEST_TIMEOUT_MINUTES} minute limit instead.

<MultiCodeEditorInteractive mqlCode={{ url: 'https://microlink.io', timeout: '10s' }} />

<Figcaption>The default value is the maximum time available on your plan: {FREE_PLAN_REQUEST_TIMEOUT_SECONDS} seconds free, {PAID_PLAN_REQUEST_TIMEOUTS}.</Figcaption>

## Plan limits

| Plan | Request timeout |
|------|-----------------|
| Free | {FREE_PLAN_REQUEST_TIMEOUT_SECONDS} seconds |
| {PLANS[0].name} | {PLANS[0].timeout} seconds |
| {PLANS[1].name} | {PLANS[1].timeout} seconds |
| {PLANS[2].name} | {PLANS[2].timeout} seconds |
| {PLANS[3].name} | {PLANS[3].timeout} seconds |
| {PLANS[4].name} | {PLANS[4].timeout} seconds |
| Enterprise | Custom |

## Formats

You can specify the value in any of the following human-readable way:

```bash
https://microlink.io&timeout=10s       # 10000
https://microlink.io&timeout=10secs    # 10000
https://microlink.io&timeout=10second  # 10000
https://microlink.io&timeout=10seconds # 10000
https://microlink.io&timeout=10000     # 10000
```

It also takes a percentage of your plan budget. Use it to get an answer back before the plan timeout fires, whatever plan the key is on:

```bash
https://microlink.io&timeout=80%25     # 80% of the plan budget
```

In a URL, `%` is written `%25`, so `timeout=80%25` reaches the API as `80%`. On pro, a bare `%` is rejected with a 400 before the request reaches the API. The SDKs encode it for you, so there you pass `'80%'`.

<Figcaption>`timeout=80%` is {FREE_PLAN_REQUEST_TIMEOUT_SECONDS * 0.8} seconds on Free, {PLANS[0].name} and {PLANS[1].name}, {PLANS[2].timeout * 0.8} seconds on {PLANS[2].name}, and {PLANS[4].timeout * 0.8} seconds on {PLANS[3].name} and {PLANS[4].name}. A percentage above 100% is the whole plan budget.</Figcaption>
