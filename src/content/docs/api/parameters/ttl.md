---
title: 'ttl'
description: 'Define the cache expiration time for your requests to balance data freshness and response speed. The ttl parameter supports human-readable formats.'
isPro: true
---

import { PLANS } from 'helpers/pro-plans'

import {
  FREE_PLAN_MAX_TTL_DAYS,
  MAX_PLAN_TTL_DAYS
} from 'helpers/plan-timeouts'

import { MultiCodeEditorInteractive } from 'components/markdown/MultiCodeEditorInteractive'
import { Type, TypeContainer } from 'components/markdown/Type'

Type: <TypeContainer><Type children='<string>'/> | <Type children='<number>'/></TypeContainer><br/>
Default: <Type children="'24h'"/>

It sets the maximum quantity of time a resource can be cached before be considered as expired over the target [url](/docs/api/parameters/url).

<MultiCodeEditorInteractive mqlCode={{ url: 'https://microlink.io', ttl: '1d' }} />

The value provided need to be at least **1 minute** and at most your [plan's maximum](#plan-limits): {FREE_PLAN_MAX_TTL_DAYS} days, or {MAX_PLAN_TTL_DAYS} on {PLANS[3].name} and {PLANS[4].name}. These formats are supported:

- as number in milliseconds (e.g., <Type children="86400000"/>).
- as humanized representation of the number (e.g., <Type children="'24h'"/>).

Any value that is not one of these formats or the `min`/`max` aliases below, including an empty `ttl`, is rejected with [EINVALQUERY](/docs/api/basics/error-codes#einvalquery).

The following humanized number variations are supported:

```bash
https://microlink.io&ttl=1d        # 86400000
https://microlink.io&ttl=1day      # 86400000
https://microlink.io&ttl=1days     # 86400000

https://microlink.io&ttl=1h        # 3600000
https://microlink.io&ttl=1hour     # 3600000
https://microlink.io&ttl=1hours    # 3600000

https://microlink.io&ttl=90s       # 90000
https://microlink.io&ttl=90secs    # 90000
https://microlink.io&ttl=90second  # 90000
https://microlink.io&ttl=90seconds # 90000
```

Additionally, we provide <Type children="'min'"/> and <Type children="'max'"/> aliases:

```bash
https://microlink.io&ttl=min     # equivalent to `1m`
https://microlink.io&ttl=max     # your plan's maximum
```

The purpose of this API parameter is to adapt our caching layer based on your necessities:

- If you are targetting a URL that changes very often and response time is not critical for you, a small value will work better.
- If you are targetting a URL that doesn't change too much or you want to maximize cache hits, getting faster response time, a higher value works better.

## Plan limits

| Plan | Maximum `ttl` |
|------|---------------|
| Free | {FREE_PLAN_MAX_TTL_DAYS} days |
| {PLANS[0].name} | {PLANS[0].maxTtlDays} days |
| {PLANS[1].name} | {PLANS[1].maxTtlDays} days |
| {PLANS[2].name} | {PLANS[2].maxTtlDays} days |
| {PLANS[3].name} | {PLANS[3].maxTtlDays} days |
| {PLANS[4].name} | {PLANS[4].maxTtlDays} days |
| Enterprise | Custom |

A `ttl` above your plan's maximum is refused with an error that names the maximum and, when a bigger plan allows more, links to the [upgrade page](https://dashboard.microlink.io/subscriptions). It is not lowered for you. A [staleTtl](/docs/api/parameters/staleTtl) counts towards the same maximum: `ttl` plus `staleTtl` cannot exceed it.

The value provided will reflected as `x-cache-ttl` as part of the response headers.
