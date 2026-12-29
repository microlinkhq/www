---
title: 'evaluate'
description: 'Execute custom JavaScript strings or functions within the headless browser context to extract dynamic data or interact with the DOM using the evaluate primitive through the Microlink SDK.'
---

import { SdkExample } from 'components/markdown/SdkExample'
import { Type, TypeContainer } from 'components/markdown/Type'
import { Figcaption } from 'components/markdown/Figcaption'

Type: <TypeContainer><Type children='<string>'/> | <Type children='<function>'/></TypeContainer><br/>

It evaluates the JavaScript provided inside the browser context over the target URL, returning the result.

It's quite similar to [selector](/docs/sdk/methods/extract/selector), but designed to specify the value to be obtained in a JavaScript-like way.

A rule with `evaluate` needs a client created with an `apiKey`, and the free one works. Without one, the request fails with [EEVALUATE](/docs/api/basics/error-codes#eevaluate) before anything runs.

<SdkExample mqlCode={{
  url: 'https://vercel.com',
  meta: false,
  data: {
    version: {
      evaluate: 'window.next.version',
      type: 'string'
    }
  }
}}>

```js
import createClient from 'microlink.io'

const microlink = createClient({ apiKey: process.env.MICROLINK_API_KEY })

const getNextVersion = url =>
  microlink.extract(url, {
    version: {
      evaluate: 'window.next.version',
      type: 'string'
    }
  })

const { version } = await getNextVersion('https://vercel.com')

console.log(`Next.js version is: ${version}`)
```

</SdkExample>

<Figcaption children='You can combine evaluate with types for data correctness.' />

It can evaluate anything browser compatible in the JavaScript context. A function is serialized to its source before being sent, so it can be as long as you need, but it runs in the page, not in your process, so it can only reach what the page can:

<SdkExample mqlCode={{
  url: 'https://overreacted.io/a-social-filesystem/',
  meta: false,
  data: {
    excerpt: {
      evaluate: 'async () => {\n        const { Readability } = await import(\n          \'https://cdn.jsdelivr.net/npm/@mozilla/readability/+esm\'\n        )\n        const reader = new Readability(document.cloneNode(true))\n        return reader.parse().excerpt\n      }',
      type: 'string'
    }
  }
}}>

```js
const getExcerpt = url =>
  microlink.extract(url, {
    excerpt: {
      evaluate: async () => {
        const { Readability } = await import(
          'https://cdn.jsdelivr.net/npm/@mozilla/readability/+esm'
        )
        const reader = new Readability(document.cloneNode(true))
        return reader.parse().excerpt
      },
      type: 'string'
    }
  })

const { excerpt } = await getExcerpt('https://overreacted.io/a-social-filesystem/')

console.log(excerpt) // => 'Formats over apps.'
```

</SdkExample>

When the logic outgrows a single expression (clicks, waits, npm packages), reach for [function](/docs/sdk/methods/function), which gives the function full Puppeteer access instead of a page-side evaluation.
