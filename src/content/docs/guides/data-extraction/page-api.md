---
title: 'Data extraction: Page API'
description: "Get a page's data from its own API. Find the call in the browser's network tab, write a URL pattern for it, and read the JSON it returns."
---

import { SdkExample } from 'components/markdown/SdkExample'
import { Figcaption } from 'components/markdown/Figcaption'
import { MultiCodeEditorInteractive } from 'components/markdown/MultiCodeEditorInteractive'
import { Link } from 'components/elements/Link'

Many pages load their content from an API after they open: a product list, search results, comments, prices. The [network](/docs/api/parameters/network) parameter returns that API's answer, so you read the data the page was built from instead of the HTML it was turned into.

Use it when:

- the content is missing from the HTML, or appears only after a while.
- the selectors change often, but the data behind them does not.
- the API has fields that the page does not show.

When the content is already in the HTML, [data rules](/docs/guides/data-extraction/defining-rules) are simpler and faster.

This guide uses [quotes.toscrape.com/scroll](https://quotes.toscrape.com/scroll), a public page made to practice on.

## Find the call

1. Open the page in your browser, then open the developer tools: `F12`, or `Option + Command + I` on a Mac.
2. Go to the **Network** tab and select the **Fetch/XHR** filter. In Firefox, the filter is named **XHR**.
3. Reload the page. The list now shows each call the page makes in the background.
4. Select a call and open its **Response** tab. Look for the one that has the text you see on the page.
5. Copy its URL from the **Headers** tab.

On the example page there is one call, and its response has the ten quotes on the screen:

```bash
https://quotes.toscrape.com/api/quotes?page=1
```

## Write the pattern

Put a `*` in place of each part of the URL that can change, such as a page number, an id or a timestamp:

| Pattern | What it matches |
|---------|-----------------|
| `https://quotes.toscrape.com/api/quotes?page=1` | Only the first page of quotes |
| `https://quotes.toscrape.com/api/quotes*` | Every page of quotes |
| `https://quotes.toscrape.com/api/*` | Every call to the API |

Start with the protocol and the host, and keep the pattern as narrow as you can. A pattern that also matches analytics calls spends the [limits](/docs/api/parameters/network#limits) on them.

## Get the data

Send the page as `url` and the pattern as `network`:

<MultiCodeEditorInteractive
  height={300}
  mqlCode={{
    apiKey: 'YOUR_API_TOKEN',
    url: 'https://quotes.toscrape.com/scroll',
    network: 'https://quotes.toscrape.com/api/quotes*',
    meta: false
  }}
/>

<Figcaption><code>network</code> needs an API key, and the free one works. Setting <code>meta: false</code> skips the metadata, which would load the page a second time.</Figcaption>

## Read the answer

`data.network` is a list, because a pattern can match several calls. Each item has the `url`, `status`, `headers` and `body` of one response, and `body` is already parsed when it is JSON:

<SdkExample mqlCode={{
  url: 'https://quotes.toscrape.com/scroll',
  network: 'https://quotes.toscrape.com/api/quotes*',
  meta: false
}}>

```js
import createClient from 'microlink.io'

const microlink = createClient({ apiKey: process.env.MICROLINK_API_KEY })

const data = await microlink.metadata('https://quotes.toscrape.com/scroll', {
  network: 'https://quotes.toscrape.com/api/quotes*',
  meta: false
})

const quotes = data.network
  .filter(({ body }) => body !== null)
  .flatMap(({ body }) => body.quotes)

console.log(quotes.length, quotes[0]?.author.name)
// 10 Albert Einstein
```

</SdkExample>

The filter skips a response that came without a body. Its `error` field says why.

## When the list is empty

An empty list (`[]`) means that no call matched. Check these in order:

- **The pattern.** Compare it with the URL in the network tab. Without a `*`, it has to match the whole URL, query string included.
- **The type of call.** Only the calls under the **Fetch/XHR** filter are read. Data written inside the HTML needs a [data rule](/docs/guides/data-extraction/defining-rules).
- **What starts the call.** Some pages ask for data only after a click or a scroll. Add [click](/docs/api/parameters/click) or [scroll](/docs/api/parameters/scroll) to the request.
- **The session.** A page that needs a login makes different calls without one. See [pages behind a login](/docs/api/parameters/network#pages-behind-a-login).

## Call the API directly

Once you know the URL, try it on its own. Some APIs answer without the page around them, and then you do not need a browser or `network`. Read the endpoint with `attr: 'json'`, one request per page of results:

<MultiCodeEditorInteractive
  height={300}
  mqlCode={{
    url: 'https://quotes.toscrape.com/api/quotes?page=2',
    data: {
      quotes: {
        attr: 'json'
      }
    },
    meta: false,
    prerender: false
  }}
/>

<Figcaption>The second page of quotes, read from the endpoint without a browser.</Figcaption>

Stay with `network` when the API refuses the direct call, which happens when it expects a token or a cookie that the page creates. See <Link href='/docs/guides/content-conversion/json-endpoint-to-json' children='JSON endpoint to JSON' /> for the direct route.

## Next step

Continue with [delivery and response shaping](/docs/guides/data-extraction/delivery-and-response) to return only the part of the answer you need, or read the [network reference](/docs/api/parameters/network) for every limit.
