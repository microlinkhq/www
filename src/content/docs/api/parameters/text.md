---
title: 'text'
description: 'Extract the readable text of any URL with one query parameter. A shorthand for the data rule that serializes the page as plain text, scoped by a CSS selector.'
---

import { MultiCodeEditorInteractive } from 'components/markdown/MultiCodeEditorInteractive'
import { Figcaption } from 'components/markdown/Figcaption'
import { Type, TypeContainer } from 'components/markdown/Type'

Type: <TypeContainer><Type children='<boolean>'/> | <Type children='<object>'/></TypeContainer><br/>
Default: <Type children='false'/>

It extracts the readable text of the target [url](/docs/api/parameters/url).

<MultiCodeEditorInteractive mqlCode={{ url: 'https://example.com', text: true, meta: false }} />

<Figcaption>Read the page text from <code>data.text</code>.</Figcaption>

When it's enabled, a new `text` data field will be part of the response payload.

```json
{
  "data": {
    "text": "Example Domain\nThis domain is for use in documentation examples..."
  },
  "status": "success"
}
```

`text=true` is a shorthand for a [data](/docs/api/parameters/data) rule. The API expands it to `data.text.attr=text` before it reads anything else, so both forms return the same response and share one cache key.

## Return text directly

Add [embed](/docs/api/parameters/embed) with `text` to get the text itself as the response body instead of JSON:

<MultiCodeEditorInteractive mqlCode={{ url: 'https://example.com', text: true, meta: false, embed: 'text' }} />

The same request as a raw URL:

```bash
https://api.microlink.io?url=https://example.com&text=true&meta=false&embed=text
```

## Metadata

`text` does not turn [meta](/docs/api/parameters/meta) off. Without `meta=false`, the response also carries the normalized metadata fields (title, description, image, and the rest), which takes longer to compute. Set `meta=false` when you only need the text.

## Options

Pass options instead of `true` to scope the extraction. Options switch the shorthand on by themselves, so `text=true` is not needed next to them.

- `selector`: a CSS [selector](/docs/sdk/methods/extract/selector) for the element to read, such as `main` or `article`. Without it, the whole page is read.
- `selectorAll`: a CSS [selectorAll](/docs/sdk/methods/extract/selectorAll) that reads every matching element and returns a list.

<MultiCodeEditorInteractive mqlCode={{ url: 'https://example.com', text: { selector: 'p' }, meta: false }} />

The same request as a raw URL:

```bash
https://api.microlink.io?url=https://example.com&text.selector=p&meta=false
```

## Errors

The API answers [EINVALQUERY](/docs/api/basics/error-codes#einvalquery) when:

- The value is not `true`, `false`, or options, as in `text=1`.
- An option is not `selector` or `selectorAll`, as in `text.toc=false`. The Markdown options belong to [markdown](/docs/api/parameters/markdown).
- The request also has a `data.text` rule. Use the shorthand or the data rule, not both. Data rules with other names, such as `data.title`, are fine next to it.

## Other values

`text=false` adds nothing to the request.

When the request has a [function](/docs/api/parameters/function), `text` is not expanded: it reaches the function as one of its arguments.

[markdown](/docs/api/parameters/markdown) is the shorthand for Markdown. There is no `html` shorthand. To get the page as HTML, use the data rule `data.html.attr=html`, described in [URL to HTML](/docs/guides/content-conversion/url-to-html).
