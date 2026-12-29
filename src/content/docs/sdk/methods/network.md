---
title: 'network'
isPro: true
description: 'Get the data a page loads in the background with the Microlink SDK: the XHR and fetch responses that match your URL patterns, usually clean JSON.'
---

import { SdkExample } from 'components/markdown/SdkExample'

The data a page loads in the background, usually clean JSON from the site's own API. It resolves to a list with every `xhr` and `fetch` response whose URL matches your pattern:

<SdkExample mqlCode={{
  url: 'https://quotes.toscrape.com/scroll',
  meta: false,
  network: 'https://quotes.toscrape.com/api/quotes*'
}}>

```js
import createClient from 'microlink.io'

const microlink = createClient({ apiKey: process.env.MICROLINK_API_KEY })

const [response] = await microlink.network(
  'https://quotes.toscrape.com/scroll',
  'https://quotes.toscrape.com/api/quotes*'
)

console.log(response.body.quotes.length) // 10
```

</SdkExample>

It needs an [API key](/docs/api/basics/authentication), and the free one works. Without one, it throws a [MicrolinkError](/docs/sdk/getting-started/errors) with the code [ENETWORK](/docs/api/basics/error-codes#enetwork).

To find the URL to match, follow the [page API guide](/docs/guides/data-extraction/page-api).

## Patterns

The second argument is a full URL, protocol included, where `*` matches any text. Pass a list of up to 10 to match any of them, still in one request:

<SdkExample mqlCode={{
  url: 'https://crates.io/crates/serde',
  meta: false,
  network: [
    'https://crates.io/api/v1/crates/serde/*',
    'https://docs.rs/crate/*'
  ]
}}>

```js
const responses = await microlink.network('https://crates.io/crates/serde', [
  'https://crates.io/api/v1/crates/serde/*',
  'https://docs.rs/crate/*'
])

const downloads = responses.find(({ url }) => url.includes('/downloads'))?.body
```

</SdkExample>

## The result

Each response has these fields, in the order the responses arrived:

- `url` `<string>`: the full URL of the response.
- `status` `<number>`: its HTTP status code.
- `headers` `<object>`: the response headers the site sent. They can include `set-cookie` and tokens, so do not publish them.
- `body`: an object or a list when the response is JSON, and text otherwise.
- `error` `<string>`: why `body` is `null`, present only when the body could not be returned.

When nothing matches, it resolves to an empty list. The [network parameter](/docs/api/parameters/network#limits) lists the size limits.

## Options

Any [shared option](/docs/sdk/getting-started/options) applies, except [prerender](/docs/api/parameters/prerender) set to `false`: the responses need a browser.

## Examples

The responses next to the metadata, in one [metadata](/docs/sdk/methods/metadata) call:

<SdkExample mqlCode={{
  url: 'https://quotes.toscrape.com/scroll',
  network: 'https://quotes.toscrape.com/api/quotes*'
}}>

```js
const { title, network } = await microlink.metadata('https://quotes.toscrape.com/scroll', {
  network: 'https://quotes.toscrape.com/api/quotes*'
})
```

</SdkExample>

From the command line, repeat `--network` for several patterns:

```bash
npx microlink.io network https://quotes.toscrape.com/scroll --network='https://quotes.toscrape.com/api/quotes*'
```
