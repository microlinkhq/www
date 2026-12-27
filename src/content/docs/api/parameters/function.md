---
title: 'function'
description: 'Execute custom JavaScript code inside a headless browser to perform advanced scraping or automation tasks. Gain full control over the page lifecycle with Puppeteer access.'
---

import {
  FREE_PLAN_FUNCTION_TIMEOUT_SECONDS,
  PAID_FUNCTION_TIMEOUT_SPAN
} from 'helpers/plan-timeouts'
import { MultiCodeEditorInteractive } from 'components/markdown/MultiCodeEditorInteractive'
import { Figcaption } from 'components/markdown/Figcaption'
import { Type } from 'components/markdown/Type'
import {
  FREE_PLAN_CONCURRENT_REQUESTS,
  FREE_PLAN_FUNCTION_CODE_SIZE
} from 'helpers/free-tier'
import FunctionCompression from 'content/fragments/function-compression.md'
import { PAID_CONCURRENCY_SPAN, PLANS } from 'helpers/pro-plans'

Type: <Type children='<string>'/>

It runs JavaScript code with runtime access to a headless browser.

A function needs an [API key](/docs/api/basics/authentication), and the free one works. Without one, the request fails with [EFUNCTION](/docs/api/basics/error-codes#efunction) before anything runs.

<MultiCodeEditorInteractive
  mqlCode={{
    apiKey: 'YOUR_API_TOKEN',
    url: 'https://microlink.io',
    function: '({ page }) => page.evaluate("jQuery.fn.jquery")',
    scripts: ['https://code.jquery.com/jquery-3.5.0.min.js']
  }}
/>

The function runtime supports `require()` for any npm package:

<MultiCodeEditorInteractive height={200} mqlCode={{
  apiKey: 'YOUR_API_TOKEN',
  url: 'https://example.com',
  function: `() => {
  const cheerio = require('cheerio')
  const $ = cheerio.load('<h1>Hello world</h1>')
  return $('h1').text()
}`
}} />

Dependencies are detected automatically from your code and installed on-the-fly during the install phase.

The runtime restricts certain system capabilities for security. Operations such as spawning child processes or writing to the filesystem outside the sandbox are not permitted.

## Request

The function will receive the parameters explained below as part of the user's request code.

### url

The URL you asked for. Available whether or not the function uses `page`, so you do not need a browser just to know which origin you are running against:

<MultiCodeEditorInteractive mqlCode={{
  apiKey: 'YOUR_API_TOKEN',
  url: 'https://example.com',
  function: '({ url }) => new URL("/robots.txt", url).href'
}} />

It is the URL you requested, not the one a redirect settles on. A function asked for on its own skips the [ping](/docs/api/parameters/ping) that would resolve that hop, so `data.url` in the response is the same URL, and the two agree.

Use `page.url()` when you need the settled one, which resolves the page:

```js
// requested http://github.com
({ url }) => url                  // => "http://github.com/"
async ({ page }) => page.url()    // => "https://github.com/"
```

Asking for `ping` explicitly settles `data.url` without changing the argument.

<H3>page</H3>

A [Puppeteer Page](https://pptr.dev/api/puppeteer.page) for the URL you asked for.:

<MultiCodeEditorInteractive mqlCode={{
  apiKey: 'YOUR_API_TOKEN',
  url: 'https://example.com',
  function: '({ page }) => page.title()'
}} />

The [page API](https://pptr.dev/api/puppeteer.page) is supported, so any method on that object is available.

The page has the size of the [viewport](/docs/api/parameters/viewport) in the request:

<MultiCodeEditorInteractive mqlCode={{
  apiKey: 'YOUR_API_TOKEN',
  url: 'https://example.com',
  meta: false,
  viewport: { width: 500, height: 700 },
  function: '({ page }) => page.evaluate(() => window.innerWidth)'
}} />

<Figcaption>The function returns 500, the width of the viewport.</Figcaption>

By default, the page is 1280×800 with a `deviceScaleFactor` of 2.

Additionally, we provide methods that extend the page:

#### page.extract()

It takes the same rules as [data](/docs/api/parameters/data) and returns one value per rule:

<MultiCodeEditorInteractive height={250} mqlCode={{
  apiKey: 'YOUR_API_TOKEN',
  url: 'https://news.ycombinator.com',
  function: `({ page }) => page.extract({
  stories: {
    selectorAll: '.athing',
    attr: {
      title: { selector: '.titleline > a', attr: 'text' },
      href: { selector: '.titleline > a', attr: 'href', type: 'url' }
    }
  }
})`
}} />

#### page.metadata()

It returns the same normalized metadata as [meta](/docs/api/parameters/meta) for the target URL:

<MultiCodeEditorInteractive mqlCode={{
  apiKey: 'YOUR_API_TOKEN',
  url: 'https://example.com',
  function: 'async ({ page }) => (await page.metadata()).title'
}} />

<H3 id='response-argument'>response</H3>

The [puppeteer#response](https://pptr.dev/api/puppeteer.httpresponse) as result of the implicit [page.goto](https://pptr.dev/api/puppeteer.page.goto). Only available when the function loads the page in a browser:

<MultiCodeEditorInteractive mqlCode={{
  apiKey: 'YOUR_API_TOKEN',
  url: 'https://edge-ping.vercel.app',
  function: '({ page, response }) => response.status()'
}} />

<H3>headers</H3>

The request headers used to fetch the target URL:

<MultiCodeEditorInteractive mqlCode={{
  apiKey: 'YOUR_API_TOKEN',
  url: 'https://example.com',
  function: '({ headers }) => headers["user-agent"]'
}} />

### Custom parameters

Any extra query parameter is forwarded to the function:

<MultiCodeEditorInteractive height={200} mqlCode={{
  apiKey: 'YOUR_API_TOKEN',
  url: 'https://example.com',
  function: '({ greetings }) => greetings',
  greetings: 'hello world'
}} />

## Response

The result is wrapped under `data.function`:

```json
{
  "status": "success",
  "data": {
    "function": {
      "isFulfilled": true,
      "value": "3.5.0",
      "profiling": {
        "phases": { "install": 0, "build": 120, "spawn": 45, "run": 890, "total": 1055 },
        "cpu": 234,
        "memory": { "total": 69996544, "used": 2359296, "heap": 4410880, "external": 1742574 },
        "size": 156
      },
      "logging": {}
    }
  }
}
```

| Field         | Description                                                                                     |
| ------------- | ----------------------------------------------------------------------------------------------- |
| `isFulfilled` | `true` when the function completed without errors                                               |
| `value`       | The return value on success, or `{ name, message }` on failure                                  |
| `profiling`   | Execution metrics: phase durations (ms), CPU time (ms), a memory breakdown (bytes), and code size (bytes) |
| `logging`     | Captured console output from the function runtime                                               |

The profiling phases are:

| Phase     | Description                                                  |
| --------- | ------------------------------------------------------------ |
| `install` | Time spent installing npm dependencies detected in your code |
| `build`   | Time spent bundling the function code                        |
| `spawn`   | Time spent starting the isolated runtime process             |
| `run`     | Time spent executing the function itself                     |
| `total`   | Wall-clock time from start to finish                         |

## Plan limits

The function parameter needs an API key. The free plan and the paid plans run it with different resource limits:

|                   | Free plan                                      | Paid plan    |
| ----------------- | ---------------------------------------------- | ------------ |
| Timeout           | {FREE_PLAN_FUNCTION_TIMEOUT_SECONDS} seconds                                     | {PAID_FUNCTION_TIMEOUT_SPAN} seconds by plan   |
| Memory            | 64 MB                                          | 128 MB       |
| Code size         | {FREE_PLAN_FUNCTION_CODE_SIZE} bytes                                     | Unlimited    |
| Concurrency       | {FREE_PLAN_CONCURRENT_REQUESTS} concurrent requests | {PAID_CONCURRENCY_SPAN} by plan, custom on Enterprise |
| Outgoing requests | Same-origin only                               | Unrestricted |

The timeout depends on the plan:

| Plan | Function timeout |
|------|------------------|
| Free | {FREE_PLAN_FUNCTION_TIMEOUT_SECONDS} seconds |
| {PLANS[0].name} | {PLANS[0].functionTimeout} seconds |
| {PLANS[1].name} | {PLANS[1].functionTimeout} seconds |
| {PLANS[2].name} | {PLANS[2].functionTimeout} seconds |
| {PLANS[3].name} | {PLANS[3].functionTimeout} seconds |
| {PLANS[4].name} | {PLANS[4].functionTimeout} seconds |
| Enterprise | Custom |

When a resource limit is exceeded, the function returns `isFulfilled: false` with a descriptive error instead of failing the entire request:

```json
{
  "data": {
    "function": {
      "isFulfilled": false,
      "value": {
        "name": "TimeoutError",
        "message": "Function exceeded the 10s free plan timeout. Paid plans run functions for up to 90s with retries."
      },
      "profiling": {},
      "logging": {}
    }
  }
}
```

The resource error types are:

| Error                  | Trigger                                                              |
| ---------------------- | -------------------------------------------------------------------- |
| `TimeoutError`         | Function wall-clock time exceeded the plan limit                     |
| `CpuTimeError`         | Function CPU time exceeded the plan limit                            |
| `MemoryError`          | Function memory usage exceeded the plan limit                        |
| `CodeSizeError`        | Function code exceeds the {FREE_PLAN_FUNCTION_CODE_SIZE} bytes free plan limit                 |
| `OutgoingRequestError` | Function made a cross-origin network request on the free plan        |

Each error message is plan-aware and tells you the exact limit that was hit.

Concurrency is the exception: with the free key, a third copy of the same function running at once against the same URL fails the whole request with [ECONCURRENCY](/docs/api/basics/error-codes#econcurrency) (HTTP 429).

## Compression

<FunctionCompression />
