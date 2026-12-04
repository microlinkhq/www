---
title: 'markdown'
description: 'Convert any URL, a web page, a PDF or an office document, into clean Markdown with one query parameter. Scope it, exclude elements, and drop the table of contents, images, or link URLs.'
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

## Options

Pass an object instead of `true` to configure the conversion. Setting any option enables `markdown`, so `markdown.toc=false` alone is enough.

| Option        | Type                  | Description |
|---------------|-----------------------|-------------|
| `selector`    | `string`              | Convert only the first element matching this CSS selector, such as `main` or `article`. |
| `selectorAll` | `string`              | Convert every element matching this CSS selector. The field is then a list. |
| `exclude`     | `string` \| `string[]` | Remove the elements matching these CSS selectors (up to 50) before conversion, such as cookie banners. With `selector`, write them relative to the selected element. |
| `toc`         | `boolean`             | `false` skips the table of contents that opens a page with headings. |
| `images`      | `boolean`             | `false` removes images. |
| `links`       | `boolean`             | `false` keeps the text of each link and drops its URL. |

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

As a raw URL:

```bash
https://api.microlink.io?url=https://docs.stripe.com/api&markdown.selector=main&markdown.exclude=nav,footer&markdown.toc=false&markdown.images=false&markdown.links=false&meta=false
```

A selector that matches nothing returns `null` for the field.

## Return the Markdown itself

Combine it with [embed](/docs/api/parameters/embed) to get the Markdown as the response body, with a `text/markdown` content type, instead of JSON:

```bash
https://api.microlink.io?url=https://docs.stripe.com/api&markdown=true&meta=false&embed=markdown
```

[meta](/docs/api/parameters/meta) keeps its default, as with [screenshot](/docs/api/parameters/screenshot). With metadata on and `embed=markdown`, the body opens with YAML frontmatter (title, description, author, date, and more). Set `meta=false` for the Markdown body alone.

## Relation to the data parameter

`markdown` is a shorthand for a [data](/docs/api/parameters/data) rule called `markdown` with `attr: 'markdown'`. These two requests are the same request, and they share one cache entry:

```bash
https://api.microlink.io?url=https://docs.stripe.com/api&markdown.selector=main
https://api.microlink.io?url=https://docs.stripe.com/api&data.markdown.selector=main&data.markdown.attr=markdown
```

Use the [data](/docs/api/parameters/data) form when you need another field name or several Markdown fields in one response. There is no `html` shorthand: use a `data` rule with `attr: 'html'`.

## Errors

The request answers `400` with `EINVALQUERY` when:

- the value is not `true`, `false`, or an object of options, such as `markdown=yes`.
- an option is not in the table above, such as `markdown.attr`.
- the same request also has a `data.markdown` rule. Use one form or the other.

In a [function](/docs/api/parameters/function) request, `markdown` is one of the function's arguments and is not converted.
