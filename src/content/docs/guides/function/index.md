---
title: 'Function'
description: "Run custom JavaScript remotely inside Microlink's headless browser, return exactly the result you need, and know when to reach for functions over simpler workflows."
---

import { SdkExample } from 'components/markdown/SdkExample'
import { Figcaption } from 'components/markdown/Figcaption'
import { MultiCodeEditorInteractive } from 'components/markdown/MultiCodeEditorInteractive'
import { Link } from 'components/elements/Link'

The [function](/docs/api/parameters/function) parameter lets you run any JavaScript remotely with full Puppeteer access, npm packages, and zero infrastructure to manage.

Send a function, get the result back. No Lambda bundle, no browser fleet, no server. Microlink handles the headless browser, installs dependencies on-the-fly, and executes your code in a sandboxed runtime.

Functions need an [API key](/docs/api/basics/authentication). The [free one](https://dashboard.microlink.io/signup) works, with no card.

## Install

The [Microlink SDK](/docs/sdk/getting-started/overview) lets you write normal JavaScript functions and run them remotely through [function](/docs/sdk/methods/function). It handles serialization, compression, and the API call for you:

```bash
npm install microlink.io
```

## Your first function

Pass a target URL and a JavaScript function. The SDK sends it to the Microlink API and returns the result:

<SdkExample mqlCode={{
  url: 'https://example.com',
  function: '() => 40 + 2',
  meta: false
}}>

```js
import createClient from 'microlink.io'

const microlink = createClient({ apiKey: process.env.MICROLINK_API_KEY })

const result = await microlink.function('https://example.com', () => 40 + 2)

console.log(result.isFulfilled) // true
console.log(result.value)       // 42
```

</SdkExample>

<Figcaption>The function runs remotely. The result includes the returned value at <code>result.value</code> and execution metrics at <code>result.profiling</code>.</Figcaption>

`page` is a Puppeteer Page for the URL you asked for. The [page API](/docs/api/parameters/function#page) is supported, including [page.extract](/docs/api/parameters/function#pageextract) and [page.metadata](/docs/api/parameters/function#pagemetadata):

<MultiCodeEditorInteractive mqlCode={{
  apiKey: 'YOUR_API_TOKEN',
  url: 'https://developer.mozilla.org/en-US/docs/Web/API/Document/title',
  function: '({ page }) => page.title()'
}} />

## Choose the lightest tool

Use [function](/docs/api/parameters/function) when the built-in parameters stop being expressive enough, not as the default for every workflow.

| If you need | Best option | Why |
|-------------|-------------|-----|
| Simple field extraction from the DOM | [data](/docs/api/parameters/data) | Declarative rules are shorter, easier to maintain, and easier to reuse |
| Inject CSS or JavaScript before another workflow | [styles](/docs/api/parameters/styles), [modules](/docs/api/parameters/modules), or [scripts](/docs/api/parameters/scripts) | Lighter than full browser automation |
| Click, wait, compute, reshape, or orchestrate custom logic | [function](/docs/api/parameters/function) | You get Puppeteer access plus any npm package |

For simpler extraction flows, start with <Link href='/docs/guides/data-extraction' children='data extraction' /> and only escalate to [function](/docs/api/parameters/function) when the declarative approach becomes limiting.

## What's next

- **[Editor](/editor)**: write a function in the browser and inspect the live response.
- **[Writing functions](/docs/guides/function/writing-functions)**: return values, custom parameters, and npm packages.
- **[Browser interaction](/docs/guides/function/browser-interaction)**: Puppeteer helpers, execution contexts, and browser automation.
- **[Profiling and performance](/docs/guides/function/profiling-and-performance)**: understand execution phases, plan limits, and optimization.
- **[Troubleshooting](/docs/guides/function/troubleshooting)**: error handling, resource errors, and common failure modes.
