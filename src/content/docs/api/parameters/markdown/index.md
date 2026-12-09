---
title: 'markdown'
description: 'Convert any URL, a web page, a PDF or an office document, into clean Markdown with one query parameter. Scope it, exclude elements, drop the table of contents, images, or link URLs, or split it into chunks for embeddings.'
---

import { MultiCodeEditorInteractive } from 'components/markdown/MultiCodeEditorInteractive'
import { Type, TypeContainer } from 'components/markdown/Type'

Type: <TypeContainer><Type children='<boolean>'/> | <Type children='<object>'/></TypeContainer><br/>
Default: <Type children='false'/>

It converts the target [url](/docs/api/parameters/url) into Markdown.

<MultiCodeEditorInteractive mqlCode={{ url: 'https://docs.stripe.com/api', markdown: true, meta: false }} />

When it's enabled, a new `markdown` data field will be part of the response payload.

```json
{
  "data": {
    "markdown": "The Stripe API is organized around [REST](https://en.wikipedia.org/wiki/Representational_State_Transfer). ..."
  },
  "status": "success"
}
```

The URL can be a web page, a PDF with a text layer, or an office document such as Word, Excel, PowerPoint, OpenDocument, RTF, or EPUB.

Pass an object instead of `true` to configure the conversion:

```js
{
  markdown: {
    selector: 'main',
    toc: false
  }
}
```

In a query string, use dot notation, such as `markdown.toc=false`. Setting any option turns Markdown on.

You can configure different specific options:

- [selector](/docs/api/parameters/markdown/selector) converts only the first element that matches.
- [selectorAll](/docs/api/parameters/markdown/selectorAll) converts every element that matches.
- [exclude](/docs/api/parameters/markdown/exclude) removes elements before the conversion.
- [toc](/docs/api/parameters/markdown/toc) skips the table of contents.
- [images](/docs/api/parameters/markdown/images) removes images.
- [links](/docs/api/parameters/markdown/links) keeps the text of each link and drops its URL.
- [chunk](/docs/api/parameters/markdown/chunk) splits the result into chunks for embeddings.

<MultiCodeEditorInteractive
  mqlCode={{
    url: 'https://docs.stripe.com/api',
    markdown: {
      selector: 'main',
      exclude: ['nav', 'footer'],
      toc: false,
      images: false,
      links: false
    },
    meta: false
  }}
/>

Also, combine it with [embed](/docs/api/parameters/embed) to get the Markdown itself as the response body, instead of JSON:

<MultiCodeEditorInteractive mqlCode={{ url: 'https://docs.stripe.com/api', markdown: true, meta: false, embed: 'markdown' }} />

With metadata on, the body opens with YAML frontmatter: title, description, author, date, and more. Set `meta: false` to get only the Markdown.

Under the hood, `markdown` is a shorthand for a [data](/docs/api/parameters/data) rule. This request does the same as `markdown: { selector: 'main' }`, and both share one cache entry:

<MultiCodeEditorInteractive mqlCode={{ url: 'https://docs.stripe.com/api', data: { markdown: { selector: 'main', attr: 'markdown' } } }} />

Use the data form when you need a different field name, or more than one Markdown field in the same response. For HTML, there is no shorthand: use a data rule with `attr: 'html'`.

The request fails with [EINVALQUERY](/docs/api/basics/error-codes#einvalquery) when it mixes both forms, or when the value is not `true`, `false`, or an object of the options above.

Inside a [function](/docs/api/parameters/function) request, markdown is passed to the function as an argument and is not converted.
