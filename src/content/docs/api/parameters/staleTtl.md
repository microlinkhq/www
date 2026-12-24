---
title: 'staleTtl'
description: 'Optimize API performance by serving cached content while simultaneously refreshing it in the background.'
isPro: true
---

import { PLANS } from 'helpers/pro-plans'

import {
  FREE_PLAN_MAX_TTL_DAYS
} from 'helpers/plan-timeouts'

import { MultiCodeEditorInteractive } from 'components/markdown/MultiCodeEditorInteractive'
import { Type, TypeContainer } from 'components/markdown/Type'

Type: <TypeContainer><Type children='<string>'/> | <Type children='<number>'/> | <Type children='<boolean>'/></TypeContainer><br/>
Default: <Type children="false"/>

It enables serve a stale response while a background refresh cache copy is being generated over the target [url](/docs/api/parameters/url).

<MultiCodeEditorInteractive mqlCode={{ url: 'https://microlink.io', ttl: '1d', staleTtl: '1h' }} />

The value provided can't be higher than [ttl](/docs/api/parameters/ttl), being supported the following formats:

- as number in milliseconds (e.g., <Type children="86400000"/>).
- as humanized representation of the number (e.g., <Type children="'24h'"/>).

`ttl` plus `staleTtl` cannot exceed your plan's maximum `ttl`, so `ttl=max` leaves no room for a `staleTtl`:

| Plan | Maximum `ttl` |
|------|---------------|
| Free | {FREE_PLAN_MAX_TTL_DAYS} days |
| {PLANS[0].name} | {PLANS[0].maxTtlDays} days |
| {PLANS[1].name} | {PLANS[1].maxTtlDays} days |
| {PLANS[2].name} | {PLANS[2].maxTtlDays} days |
| {PLANS[3].name} | {PLANS[3].maxTtlDays} days |
| {PLANS[4].name} | {PLANS[4].maxTtlDays} days |
| Enterprise | Custom |

A request whose `ttl` plus `staleTtl` is above your plan's maximum is refused with an error that names the maximum and, when a bigger plan allows more, links to the [upgrade page](https://dashboard.microlink.io/subscriptions).

`false` turns it off, which is the default. `true`, an empty `staleTtl`, or any value that is not one of these formats is rejected with [EINVALQUERY](/docs/api/basics/error-codes#einvalquery).

The following humanized number variations are supported:

```bash
https://microlink.io&staleTtl=1d        # 86400000
https://microlink.io&staleTtl=1day      # 86400000
https://microlink.io&staleTtl=1days     # 86400000

https://microlink.io&staleTtl=1h        # 3600000
https://microlink.io&staleTtl=1hour     # 3600000
https://microlink.io&staleTtl=1hours    # 3600000

https://microlink.io&staleTtl=90s       # 90000
https://microlink.io&staleTtl=90secs    # 90000
https://microlink.io&staleTtl=90second  # 90000
https://microlink.io&staleTtl=90seconds # 90000
```

A good pattern is a window shorter than the ttl, such as `ttl=1d` with `staleTtl=1h`: a request in the last hour of the ttl gets the cached copy instantly while a background refresh generates a new one. `staleTtl=0` does not do this: a copy only counts as stale once its ttl has passed, and by then it is gone, so the request renders fresh.
