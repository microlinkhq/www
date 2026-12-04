---
title: 'text'
description: 'Extract the readable text of any URL, a web page, a PDF or an office document, with one query parameter. Scope it to the content with a CSS selector.'
---

import { MultiCodeEditorInteractive } from 'components/markdown/MultiCodeEditorInteractive'
import { Type, TypeContainer } from 'components/markdown/Type'

Type: <TypeContainer><Type children='<boolean>'/> | <Type children='<object>'/></TypeContainer><br/>
Default: <Type children='false'/>

It extracts the readable text of the target [url](/docs/api/parameters/url), without markup.

<MultiCodeEditorInteractive mqlCode={{ url: 'https://example.com', text: true, meta: false }} />

When it's enabled, a new `text` data field will be part of the response payload.

```json
{
  "data": {
    "text": "This domain is for use in documentation examples without needing permission. ..."
  },
  "status": "success"
}
```

## Options

Pass an object instead of `true` to scope the extraction. Setting any option enables `text`.

| Option        | Type     | Description |
|---------------|----------|-------------|
| `selector`    | `string` | Extract only the first element matching this CSS selector, such as `main` or `article`. |
| `selectorAll` | `string` | Extract every element matching this CSS selector. The field is then a list. |

<MultiCodeEditorInteractive mqlCode={{ url: 'https://example.com', text: { selector: 'p' }, meta: false }} />

A selector that matches nothing returns `null` for the field.

## Relation to the data parameter

`text` is a shorthand for a [data](/docs/api/parameters/data) rule called `text` with `attr: 'text'`. These two requests are the same request, and they share one cache entry:

```bash
https://api.microlink.io?url=https://example.com&text.selector=p
https://api.microlink.io?url=https://example.com&data.text.selector=p&data.text.attr=text
```

Use the [data](/docs/api/parameters/data) form when you need another field name or several text fields in one response. For Markdown, use [markdown](/docs/api/parameters/markdown). There is no `html` shorthand: use a `data` rule with `attr: 'html'`.

## Errors

The request answers `400` with `EINVALQUERY` when:

- the value is not `true`, `false`, or an object of options, such as `text=yes`.
- an option is not in the table above, such as `text.toc`.
- the same request also has a `data.text` rule. Use one form or the other.

In a [function](/docs/api/parameters/function) request, `text` is one of the function's arguments and is not converted.
