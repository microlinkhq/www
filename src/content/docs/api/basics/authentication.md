---
title: Authentication
description: 'Securely authenticate your Microlink API requests using x-api-key headers. Includes best practices for production integration and protecting tokens via proxy for frontend usage.'
---

import { MultiCodeEditorInteractive } from 'components/markdown/MultiCodeEditorInteractive'
import {
  FREE_PLAN_REQUEST_TIMEOUT_SECONDS,
  PRO_PLAN_REQUEST_TIMEOUT_SECONDS
} from 'helpers/plan-timeouts'

The authentication is done passing the API key of your [Microlink account](https://dashboard.microlink.io/signup) as `x-api-key` request header. Every account gets a free API key that unlocks the pro parameters ([ttl](/docs/api/parameters/ttl), [headers](/docs/api/parameters/headers), [proxy](/docs/api/parameters/proxy)…) except `prompt`, with the free plan's {FREE_PLAN_REQUEST_TIMEOUT_SECONDS}s timeout and [function](/docs/api/parameters/function) limits. A [paid plan](/pricing) adds quota and `prompt`, raises the timeout to {PRO_PLAN_REQUEST_TIMEOUT_SECONDS}s and lifts the function limits.

<MultiCodeEditorInteractive mqlCode={{ url: 'https://github.com/microlinkhq', apiKey: 'YOUR_API_TOKEN' }} />

You can ensure your authentication is done correctly checking the `x-pricing-plan` header on the response.

```headers{3}
content-type    : application/json; charset=utf-8
x-response-time : 1.7s
x-pricing-plan  : pro
x-cache-ttl     : 86400000
x-request-id    : iad:2eb66538-0a16-4c56-b613-511d99507c9f
x-cache-status  : MISS
cache-control   : public, must-revalidate, max-age=0
x-fetch-time    : 0ms
```

If you need to consume the API from a frontend side (e.g, from a website), don't attach your API token directly in your client code: It will easy to a visitor leak it and consume your API quota without consent.

Instead, you need to setup a mechanism to just allow consume your token for a allowed list of trusted domains. 

Check our repositories [proxy](https://github.com/microlinkhq/proxy) and [edge-proxy](https://github.com/microlinkhq/edge-proxy) to accomplish that, only allowing a list of well-known domains to consume your API quota.
