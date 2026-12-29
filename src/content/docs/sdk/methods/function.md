---
title: 'function'
description: 'Execute your own JavaScript against a live page with the Microlink SDK: full Puppeteer access, npm packages, named arguments, profiling, and automatic compression, with no browser fleet to manage.'
---

import { SdkExample } from 'components/markdown/SdkExample'
import {
  FREE_PLAN_FUNCTION_TIMEOUT_SECONDS,
  PAID_FUNCTION_TIMEOUT_SPAN
} from 'helpers/plan-timeouts'
import {
  FREE_PLAN_CONCURRENT_REQUESTS,
  FREE_PLAN_FUNCTION_CODE_SIZE
} from 'helpers/free-tier'
import FunctionCompression from 'content/fragments/function-compression.md'
import { PAID_CONCURRENCY_SPAN } from 'helpers/pro-plans'

Execute your own JavaScript remotely and get the value back. The function runs in a sandboxed Node.js runtime on Microlink's side; code that never touches `page` runs faster and cheaper. It needs a client created with an `apiKey`, and the free one works:

<SdkExample mqlCode={{
  url: 'https://example.com',
  function: '() => 40 + 2',
  meta: false
}}>

```js
const { value } = await microlink.function('https://example.com', () => 40 + 2)

console.log(value) // 42
```

</SdkExample>

## Browser access

`page.content()`, `page.extract()`, and `page.metadata()` fetch the page when you call them, with no browser. Other methods, such as `page.title()`, `page.click()`, or `page.evaluate()`, load the page in a browser once and hand you the full [Puppeteer Page](https://pptr.dev/api/puppeteer.page) object:

<SdkExample mqlCode={{
  url: 'https://example.com',
  function: `async ({ page }) => {
  await page.waitForSelector('title')
  return page.$eval('title', el => el.textContent)
}`,
  meta: false
}}>

```js
const { value } = await microlink.function('https://example.com', async ({ page }) => {
  await page.waitForSelector('title')
  return page.$eval('title', el => el.textContent)
})
```

</SdkExample>

The function always receives `url`, the target of the request, without starting a browser. It also receives `response` (the Puppeteer response of that navigation) when the function loads the page in a browser, and `headers`. Any npm package can be required from inside the function; dependencies are detected, installed on the fly, and cached. See [browser interaction](/docs/guides/function/browser-interaction) and [writing functions](/docs/guides/function/writing-functions) for the patterns.

The function can also be passed as a string of JavaScript source.

## Result

It resolves to the [function response](/docs/api/parameters/function#response) object:

- **`isFulfilled`**: `true` when the function completed without throwing.
- **`value`**: the return value on success, or `{ name, message }` describing the error on failure.
- **`profiling`**: execution metrics: phase durations, CPU time, memory breakdown, and code size.
- **`logging`**: the console output captured from the function runtime.

A throwing function does not reject the promise; check `isFulfilled` instead:

<SdkExample mqlCode={{
  url: 'https://example.com',
  function: `() => {
  throw new Error('boom')
}`,
  meta: false
}}>

```js
const result = await microlink.function('https://example.com', () => {
  throw new Error('boom')
})

console.log(result.isFulfilled) // false
console.log(result.value.name, result.value.message) // 'Error' 'boom'
```

</SdkExample>

## Options

The third argument takes the [shared options](/docs/sdk/getting-started/options), so [scripts](/docs/api/parameters/scripts), [click](/docs/api/parameters/click), [waitForSelector](/docs/api/parameters/waitForSelector), or [headers](/docs/api/parameters/headers) can prepare the page before your code runs:

<SdkExample mqlCode={{
  url: 'https://microlink.io',
  function: '({ page }) => page.evaluate(\'jQuery.fn.jquery\')',
  meta: false,
  scripts: 'https://code.jquery.com/jquery-3.5.0.min.js'
}}>

```js
const { value } = await microlink.function(
  'https://microlink.io',
  ({ page }) => page.evaluate('jQuery.fn.jquery'),
  { scripts: 'https://code.jquery.com/jquery-3.5.0.min.js' }
)
```

</SdkExample>

Normalized metadata is skipped by default (`meta: false`) so the request only pays for the function; pass `meta: true` to get it back in the API response.

### Custom parameters

Any option that isn't an API parameter is forwarded to the function as a named argument, which makes one function reusable across requests without changing its code:

<SdkExample mqlCode={{
  url: 'https://example.com',
  function: '({ page, selector }) => page.$eval(selector, el => el.textContent)',
  meta: false,
  selector: 'title'
}}>

```js
const { value } = await microlink.function(
  'https://example.com',
  ({ page, selector }) => page.$eval(selector, el => el.textContent),
  { selector: 'title' }
)
```

</SdkExample>

## Compression

<FunctionCompression />

## Limits

|                   | Free plan                                      | Paid plan    |
| ----------------- | ---------------------------------------------- | ------------ |
| Timeout           | {FREE_PLAN_FUNCTION_TIMEOUT_SECONDS} seconds                                     | {PAID_FUNCTION_TIMEOUT_SPAN} seconds by plan   |
| Memory            | 64 MB                                          | 128 MB       |
| Code size         | {FREE_PLAN_FUNCTION_CODE_SIZE} bytes                                     | Unlimited    |
| Concurrency       | {FREE_PLAN_CONCURRENT_REQUESTS} concurrent requests | {PAID_CONCURRENCY_SPAN} by plan, custom on Enterprise |
| Outgoing requests | Same-origin only                               | Unrestricted |

Exceeding a resource limit returns `isFulfilled: false` with a plan-aware error such as `TimeoutError`. Exceeding the concurrency limit fails the whole call with [ECONCURRENCY](/docs/api/basics/error-codes#econcurrency) instead. See [plan limits](/docs/api/parameters/function#plan-limits) and [troubleshooting](/docs/guides/function/troubleshooting).

See the [function guide](/docs/guides/function) for writing patterns, package dependencies, and profiling.
