---
title: 'Options'
description: 'How the Microlink SDK routes options, plus the shared options every method accepts: browser emulation, page lifecycle, cache, and request controls.'
---

import { SdkExample } from 'components/markdown/SdkExample'
import { PLANS } from 'helpers/pro-plans'

import {
  FREE_PLAN_REQUEST_TIMEOUT_SECONDS,
  PAID_REQUEST_TIMEOUT_SPAN,
  MAX_PLAN_REQUEST_TIMEOUT_SECONDS
} from 'helpers/plan-timeouts'

Every method accepts an options object as its last argument. Its keys are routed automatically so you never have to remember how the underlying API call is shaped:

- **Method-specific keys**: such as `fullPage` for [screenshot](/docs/sdk/methods/screenshot), `format` for [pdf](/docs/sdk/methods/pdf), or `selector` for [markdown](/docs/sdk/methods/markdown), are nested under the right product parameter. Each method page lists its own keys.
- **`headers`**: sent as HTTP request headers, never serialized into the URL.
- **Everything else**: passed through as top-level API query parameters. The useful ones are listed below.

<SdkExample mqlCode={{
  url: 'https://example.com',
  device: 'iPhone 11',
  meta: false,
  screenshot: {
    fullPage: true
  }
}}>

```js
const { url } = await microlink.screenshot('https://example.com', {
  fullPage: true,
  device: 'iPhone 11'
})
```

</SdkExample>

Here `fullPage` nests under [screenshot](/docs/api/parameters/screenshot) while `device` stays a top-level [query parameter](/docs/api/parameters/device).

## Shared options

Any method can combine its own keys with these. They control the browser session, the page lifecycle, and the cache behind every call.

### Browser

- [device](/docs/api/parameters/device) `<string>`: emulates a device preset (viewport, user agent, and capabilities) (default: `'macbook pro 13'`).
- [viewport](/docs/api/parameters/viewport) `<object>`: sets the browser visible area and device capabilities directly.
- [colorScheme](/docs/api/parameters/colorScheme) `<string>`: sets the CSS color scheme preference: `'light'`, `'dark'`, or `'no-preference'` (default).
- [mediaType](/docs/api/parameters/mediaType) `<string>`: sets the CSS media type, e.g. `'print'` (default: `'screen'`).
- [javascript](/docs/api/parameters/javascript) `<boolean>`: enables or disables JavaScript execution in the page (default: `true`).
- [animations](/docs/api/parameters/animations) `<boolean>`: enables or disables CSS animations and transitions (default: `false`).
- [adblock](/docs/api/parameters/adblock) `<boolean>`: blocks ads, trackers, and cookie consent services (default: `true`).

A retina-density mobile capture in dark mode:

<SdkExample mqlCode={{
  url: 'https://example.com',
  colorScheme: 'dark',
  viewport: {
    width: 640,
    height: 400,
    deviceScaleFactor: 2,
    isMobile: true
  },
  meta: false,
  screenshot: true
}}>

```js
const { url } = await microlink.screenshot('https://example.com', {
  colorScheme: 'dark',
  viewport: {
    width: 640,
    height: 400,
    deviceScaleFactor: 2,
    isMobile: true
  }
})
```

</SdkExample>

### Page

- [prerender](/docs/api/parameters/prerender) `<boolean> | <string>`: controls whether the content is fetched with a headless browser (default: `'auto'`).
- [waitForSelector](/docs/api/parameters/waitForSelector) `<string>`: waits until the element matching the CSS selector appears.
- [waitForTimeout](/docs/api/parameters/waitForTimeout) `<string> | <number>`: waits a fixed amount of time before processing the content.
- [waitUntil](/docs/api/parameters/waitUntil) `<string> | <string[]>`: the browser lifecycle events to wait for (default: `'auto'`).
- [click](/docs/api/parameters/click) `<string> | <string[]>`: clicks the elements matching the CSS selectors.
- [scroll](/docs/api/parameters/scroll) `<string>`: scrolls to the element matching the CSS selector.
- [scripts](/docs/api/parameters/scripts) `<string> | <string[]>`: injects scripts into the page, as code or URLs. It needs an `apiKey`.
- [styles](/docs/api/parameters/styles) `<string> | <string[]>`: injects styles into the page, as CSS rules or URLs.
- [modules](/docs/api/parameters/modules) `<string> | <string[]>`: injects ES modules into the page. It needs an `apiKey`.
- [network](/docs/api/parameters/network) `<string> | <string[]>`: returns the XHR and fetch responses whose URL matches a pattern. It needs an `apiKey`.

Click through to the next page, hide the header, and wait for the content before capturing:

<SdkExample mqlCode={{
  url: 'https://quotes.toscrape.com/js/',
  click: '.pager .next a',
  styles: ['.header-box { display: none }'],
  waitForSelector: '.quote',
  meta: false,
  screenshot: true
}}>

```js
const { url } = await microlink.screenshot('https://quotes.toscrape.com/js/', {
  click: '.pager .next a',
  styles: ['.header-box { display: none }'],
  waitForSelector: '.quote'
})
```

</SdkExample>

### Cache

- [ttl](/docs/api/parameters/ttl) `<string> | <number>`: how long the response stays cached (default: `'24h'`).
- [staleTtl](/docs/api/parameters/staleTtl) `<string> | <number> | <boolean>`: serves a stale copy while a fresh one regenerates in the background (default: `false`).
- [force](/docs/api/parameters/force) `<boolean>`: bypasses the cache to get a fresh copy (default: `false`).
- [cacheKey](/docs/api/parameters/cacheKey) `<string>`: extends the cache key with a custom identifier.

Cache for six days, serving stale copies instantly while a fresh one regenerates behind the scenes:

<SdkExample mqlCode={{
  url: 'https://example.com',
  ttl: '6d',
  staleTtl: '1d'
}}>

```js
const metadata = await microlink.metadata('https://example.com', {
  ttl: '6d',
  staleTtl: '1d'
})
```

</SdkExample>

### Request

- [timeout](/docs/api/parameters/timeout) `<string> | <number>`: the maximum time allowed for the request lifecycle, as a duration or a percentage of the plan budget such as `'80%'` (default: {FREE_PLAN_REQUEST_TIMEOUT_SECONDS}s free / {PAID_REQUEST_TIMEOUT_SPAN}s on paid plans).
- [retry](/docs/api/parameters/retry) `<number>`: how many retries to perform under an internal browser error (default: `2`).
- [proxy](/docs/api/parameters/proxy) `<string> | <object>`: resolves any sub-request through an HTTP proxy server.
- [filename](/docs/api/parameters/filename) `<string>`: the filename associated with a generated asset.
- [ping](/docs/api/parameters/ping) `<boolean> | <object>`: verifies every URL in the payload is publicly reachable (default: `true`).
- [palette](/docs/api/parameters/palette) `<boolean>`: adds dominant colors and accessible color pairs to every image field (default: `false`).

On {PLANS[3].name} or {PLANS[4].name}, give a slow page the full {MAX_PLAN_REQUEST_TIMEOUT_SECONDS}s, retry harder, and name the resulting document:

<SdkExample mqlCode={{
  url: 'https://paulgraham.com/greatwork.html',
  timeout: '90s',
  retry: 3,
  filename: 'greatwork.pdf',
  meta: false,
  pdf: true
}}>

```js
const { url } = await microlink.pdf('https://paulgraham.com/greatwork.html', {
  timeout: '90s',
  retry: 3,
  filename: 'greatwork.pdf'
})
```

</SdkExample>

## Headers

Use `headers` to authenticate against the target page. Any header prefixed with `x-api-header-` is forwarded to the target site with the prefix stripped:

```js
const markdown = await microlink.markdown('https://x.com/some/article', {
  cacheKey: 'YOUR_RANDOM_VALUE',
  headers: {
    'x-api-header-cookie': 'auth_token=…'
  }
})
```

Responses are cached by URL, and forwarded headers are not part of it. Use a `cacheKey` that is hard to guess to [give each user a separate cache entry](/docs/guides/common/private-pages#give-each-user-a-separate-cache-entry).

See [headers](/docs/api/parameters/headers) for the full behavior.

## Client-level defaults

Options passed to `createClient` apply to every call, and per-call options win over them:

<SdkExample mqlCode={{
  url: 'https://example.com',
  ttl: '12h',
  meta: false,
  pdf: true
}}>

```js
const microlink = createClient({
  apiKey: process.env.MICROLINK_API_KEY,
  ttl: '1d'
})

await microlink.pdf('https://example.com', { ttl: '12h' })
```

</SdkExample>

Two options only make sense at the client level:

- `apiKey` `<string>`: authenticates every request and switches the client to the [pro endpoint](/docs/api/basics/endpoint).
- `endpoint` `<string>`: overrides the API endpoint, for example to point at a self-hosted or enterprise deployment. When omitted, the client picks `https://api.microlink.io` or `https://pro.microlink.io` based on whether an `apiKey` is present.

```js
const microlink = createClient({
  apiKey: process.env.MICROLINK_API_KEY,
  endpoint: 'https://microlink.internal.example.com'
})
```
