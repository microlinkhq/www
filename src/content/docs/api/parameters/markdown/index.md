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

The URL can be a web page, a PDF file with a text layer, or a `docx`, `xlsx`, `pptx`, `odt`, `rtf`, or `epub` document.

In the SDK, use `markdown: true` for the default behavior or pass an object when you need Markdown-specific options:

```js
{
  markdown: {
    selector: 'main',
    toc: false
  }
}
```

In raw query strings, the same options are expressed with dot notation such as `markdown.selector=main`. Setting any option enables `markdown`, so `markdown.toc=false` alone is enough.

You can configure different specific options, such as [selector](/docs/api/parameters/markdown/selector), [selectorAll](/docs/api/parameters/markdown/selectorAll), [exclude](/docs/api/parameters/markdown/exclude), [toc](/docs/api/parameters/markdown/toc), [images](/docs/api/parameters/markdown/images), or [links](/docs/api/parameters/markdown/links), or split it into chunks for embeddings with [chunk](/docs/api/parameters/markdown/chunk):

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

Also, combine it with [embed](/docs/api/parameters/embed) to get the Markdown as the response body, with a `text/markdown` content type, instead of JSON:

```bash
https://api.microlink.io?url=https://docs.stripe.com/api&markdown=true&meta=false&embed=markdown
```

[meta](/docs/api/parameters/meta) keeps its default, as with [screenshot](/docs/api/parameters/screenshot). With metadata on and `embed=markdown`, the body opens with YAML frontmatter (title, description, author, date, and more). Set `meta=false` for the Markdown body alone.

`markdown` is a shorthand for a [data](/docs/api/parameters/data) rule called `markdown` with `attr: 'markdown'`. These two requests are the same request, and they share one cache entry:

```bash
https://api.microlink.io?url=https://docs.stripe.com/api&markdown.selector=main
https://api.microlink.io?url=https://docs.stripe.com/api&data.markdown.selector=main&data.markdown.attr=markdown
```

Use the [data](/docs/api/parameters/data) form when you need another field name or several Markdown fields in one response. There is no `html` shorthand: use a `data` rule with `attr: 'html'`. A request with both `markdown` and a `data.markdown` rule fails with [EINVALQUERY](/docs/api/basics/error-codes#einvalquery), and so does a value that is not `true`, `false`, or an object of the options above, such as `markdown=yes` or `markdown.attr`.

In a [function](/docs/api/parameters/function) request, `markdown` is one of the function's arguments and is not converted.
