---
title: 'markdown'
description: 'Convert any URL to clean Markdown with the Microlink SDK, scoped to a CSS selector when needed. Ready for LLM context windows, RAG pipelines, and documentation imports.'
---

import { SdkExample } from 'components/markdown/SdkExample'

The page as clean Markdown, ready for LLM context windows. It resolves to a string:

<SdkExample mqlCode={{
  url: 'https://example.com',
  meta: false,
  data: {
    markdown: {
      attr: 'markdown'
    }
  }
}}>

```js
const markdown = await microlink.markdown('https://example.com')
```

</SdkExample>

Headings, links, lists, tables, and code blocks are preserved; scripts and styles are dropped. The page content comes first and the site's footer links come after it, so an agent can discover the rest of the site. To get only the content, use `selector` or `exclude`. Documents work too: point it at a PDF with a text layer or an office file (`docx`, `xlsx`, `pptx`, `odt`, `rtf`, `epub`) and the content is converted the same way.

## Options

- [selector](/docs/sdk/methods/extract/selector) `<string>`: scopes the conversion to the first element matching the CSS selector.
- [selectorAll](/docs/sdk/methods/extract/selectorAll) `<string> | <string[]>`: scopes the conversion to every matching element, resolving to an array with one Markdown string per match.
- [type](/docs/sdk/methods/extract/type) `<string>`: overrides how the extracted value is normalized, per the [rules grammar](/docs/sdk/methods/extract).
- `exclude` `<string> | <string[]>`: CSS selectors, up to 50, of elements to remove before conversion, such as cookie banners or feedback widgets. With `selector`, it only sees the selected element.
- `toc` `<boolean>`: `false` skips the table of contents that opens a page with headings. It repeats every heading, so turn it off for LLMs and embeddings.
- `images` `<boolean>`: `false` removes images.
- `links` `<boolean>`: `false` keeps the text of each link and drops its URL.
- [chunk](/docs/api/parameters/markdown/chunk) `<boolean> | <object>`: resolves to an array of `{ text, tokens, headings }` chunks ready to embed, instead of one string. Pass `{ tokens, overlap }` to change the chunk size (512 tokens by default) and the overlap (64 by default).

Any [shared option](/docs/sdk/getting-started/options) applies too. [prerender](/docs/api/parameters/prerender) and [waitForSelector](/docs/api/parameters/waitForSelector) matter most here: client-side rendered content only exists after JavaScript runs.

## Examples

Keep just the article body, leaving out headers, footers, and sidebars:

<SdkExample mqlCode={{
  url: 'https://overreacted.io/a-social-filesystem/',
  meta: false,
  data: {
    markdown: {
      attr: 'markdown',
      selector: 'article'
    }
  }
}}>

```js
const markdown = await microlink.markdown('https://overreacted.io/a-social-filesystem/', {
  selector: 'article'
})
```

</SdkExample>

Trim the output before it goes to an LLM:

<SdkExample mqlCode={{
  url: 'https://docs.stripe.com/api',
  meta: false,
  data: {
    markdown: {
      attr: 'markdown',
      selector: 'main',
      exclude: ['nav', 'footer'],
      toc: false,
      images: false,
      links: false
    }
  }
}}>

```js
const markdown = await microlink.markdown('https://docs.stripe.com/api', {
  selector: 'main',
  exclude: ['nav', 'footer'],
  toc: false,
  images: false,
  links: false
})
```

</SdkExample>

From the CLI, the same options are flags:

```bash
npx microlink.io markdown https://docs.stripe.com/api --selector=main --exclude=nav,footer --no-toc --no-images --no-links
```

Split it into chunks for embeddings:

<SdkExample mqlCode={{
  url: 'https://docs.stripe.com/api',
  meta: false,
  data: {
    markdown: {
      attr: 'markdown',
      selector: 'main',
      chunk: {
        tokens: 1024,
        overlap: 128
      }
    }
  }
}}>

```js
const chunks = await microlink.markdown('https://docs.stripe.com/api', {
  selector: 'main',
  chunk: { tokens: 1024, overlap: 128 }
})

console.log(chunks[0].tokens)
```

</SdkExample>

One string per comment on a discussion page:

<SdkExample mqlCode={{
  url: 'https://news.ycombinator.com/item?id=1',
  meta: false,
  data: {
    markdown: {
      attr: 'markdown',
      selectorAll: '.comment'
    }
  }
}}>

```js
const comments = await microlink.markdown('https://news.ycombinator.com/item?id=1', {
  selectorAll: '.comment'
})

console.log(comments.length)
```

</SdkExample>

Wait for a client-side rendered page to finish before converting:

<SdkExample mqlCode={{
  url: 'https://quotes.toscrape.com/js/',
  prerender: true,
  waitForSelector: '.quote',
  meta: false,
  data: {
    markdown: {
      attr: 'markdown'
    }
  }
}}>

```js
const markdown = await microlink.markdown('https://quotes.toscrape.com/js/', {
  prerender: true,
  waitForSelector: '.quote'
})
```

</SdkExample>

Under the hood the call is an [extraction rule](/docs/sdk/methods/extract) with `attr: 'markdown'`; use [extract](/docs/sdk/methods/extract) when you want Markdown for one field and other values alongside it.

See [URL to Markdown](/docs/guides/content-conversion/url-to-markdown) in the content conversion guide for scoping strategies, document support, and LLM pipelines.
