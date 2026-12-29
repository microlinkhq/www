---
title: 'text'
description: 'Get readable plain text from any URL with the Microlink SDK, with the markup stripped out and optionally scoped to a CSS selector.'
---

import { SdkExample } from 'components/markdown/SdkExample'

Readable plain text with the markup stripped out. It resolves to a string:

<SdkExample mqlCode={{
  url: 'https://example.com',
  meta: false,
  data: {
    text: {
      attr: 'text'
    }
  }
}}>

```js
const text = await microlink.text('https://example.com')
```

</SdkExample>

Leading, trailing, and repeated whitespace is collapsed, which keeps the output compact for indexing, search, or token-budgeted prompts. PDFs with a text layer and office documents are converted too.

## Options

It takes the same scoping options as [markdown](/docs/sdk/methods/markdown):

- [selector](/docs/sdk/methods/extract/selector) `<string>`: returns the text of the first element matching the CSS selector.
- [selectorAll](/docs/sdk/methods/extract/selectorAll) `<string> | <string[]>`: returns the text of every matching element, as an array.
- [type](/docs/sdk/methods/extract/type) `<string>`: overrides how the extracted value is normalized, per the [rules grammar](/docs/sdk/methods/extract).

Any [shared option](/docs/sdk/getting-started/options) applies too.

## Examples

Skip navigation and footers by scoping to the article:

<SdkExample mqlCode={{
  url: 'https://vercel.com/blog/vercel-ship-2024',
  meta: false,
  data: {
    text: {
      attr: 'text',
      selector: 'article'
    }
  }
}}>

```js
const text = await microlink.text('https://vercel.com/blog/vercel-ship-2024', {
  selector: 'article'
})
```

</SdkExample>

Every headline on a news front page:

<SdkExample mqlCode={{
  url: 'https://news.ycombinator.com',
  meta: false,
  data: {
    text: {
      attr: 'text',
      selectorAll: '.titleline > a'
    }
  }
}}>

```js
const headlines = await microlink.text('https://news.ycombinator.com', {
  selectorAll: '.titleline > a'
})
```

</SdkExample>

Prefer [markdown](/docs/sdk/methods/markdown) when structure matters (headings, lists, and links survive there) and `text` when only the words do.

See [URL to Text](/docs/guides/content-conversion/url-to-text) in the content conversion guide.
