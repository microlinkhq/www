---
title: 'html'
description: 'Get the rendered HTML of any URL with the Microlink SDK, optionally scoped to a CSS selector.'
---

import { SdkExample } from 'components/markdown/SdkExample'

The page HTML, rendered in a browser after JavaScript runs by default ([prerender](/docs/api/parameters/prerender) `'auto'` skips the browser for a known list of sites whose HTML is complete without it; pass `prerender: true` to force it). It resolves to a string:

<SdkExample mqlCode={{
  url: 'https://example.com',
  meta: false,
  data: {
    html: {
      attr: 'html'
    }
  }
}}>

```js
const html = await microlink.html('https://example.com')
```

</SdkExample>

Unlike a plain `fetch`, the markup reflects the DOM after client-side rendering when [prerender](/docs/api/parameters/prerender) kicks in, so single-page applications return their real content.

## Options

It takes the same scoping options as [markdown](/docs/sdk/methods/markdown):

- [selector](/docs/sdk/methods/extract/selector) `<string>`: returns the inner HTML of the first element matching the CSS selector.
- [selectorAll](/docs/sdk/methods/extract/selectorAll) `<string> | <string[]>`: returns the inner HTML of every matching element, as an array.
- [type](/docs/sdk/methods/extract/type) `<string>`: overrides how the extracted value is normalized, per the [rules grammar](/docs/sdk/methods/extract).

Any [shared option](/docs/sdk/getting-started/options) applies too.

## Examples

Only the main content region:

<SdkExample mqlCode={{
  url: 'https://microlink.io',
  meta: false,
  data: {
    html: {
      attr: 'html',
      selector: 'main'
    }
  }
}}>

```js
const html = await microlink.html('https://microlink.io', {
  selector: 'main'
})
```

</SdkExample>

Grab every product card of a listing to parse on your side:

<SdkExample mqlCode={{
  url: 'https://books.toscrape.com',
  waitForSelector: '.product_pod',
  meta: false,
  data: {
    html: {
      attr: 'html',
      selectorAll: '.product_pod'
    }
  }
}}>

```js
const cards = await microlink.html('https://books.toscrape.com', {
  selectorAll: '.product_pod',
  waitForSelector: '.product_pod'
})
```

</SdkExample>

Render a client-side application and inject a stylesheet before capturing the markup:

<SdkExample mqlCode={{
  url: 'https://quotes.toscrape.com/js/',
  prerender: true,
  styles: ['.header-box { display: none }'],
  meta: false,
  data: {
    html: {
      attr: 'html'
    }
  }
}}>

```js
const html = await microlink.html('https://quotes.toscrape.com/js/', {
  prerender: true,
  styles: ['.header-box { display: none }']
})
```

</SdkExample>

For the outer HTML of an element, or attributes instead of markup, write the rule yourself with [extract](/docs/sdk/methods/extract) and `attr: 'outerHTML'`.

See [URL to HTML](/docs/guides/content-conversion/url-to-html) in the content conversion guide.
