---
title: 'markdown › selectorAll'
description: 'Convert every element matching a CSS selector into its own Markdown string, such as each article in a feed or each section of a page.'
---

import { MultiCodeEditorInteractive } from 'components/markdown/MultiCodeEditorInteractive'
import { Type } from 'components/markdown/Type'

Type: <Type children='<string>'/>

It converts every element matching this CSS selector of the target [url](/docs/api/parameters/url) into [markdown](/docs/api/parameters/markdown). The field is then a list, with one Markdown string per element, in page order.

<MultiCodeEditorInteractive mqlCode={{ url: 'https://docs.stripe.com/api', markdown: { selectorAll: 'h2', toc: false }, meta: false }} />

```json
{
  "data": {
    "markdown": [
      "## Just getting started?",
      "## Not a developer?"
    ]
  },
  "status": "success"
}
```

Each element is converted on its own, so each one gets its own table of contents when it has headings. Set [toc](/docs/api/parameters/markdown/toc) to `false` to drop them.

```bash
https://api.microlink.io?url=https://docs.stripe.com/api&markdown.selectorAll=h2&markdown.toc=false&meta=false
```

A selector that matches nothing returns `null` for the field. With [chunk](/docs/api/parameters/markdown/chunk), the field is a list with one list of chunks per element.

To convert only the first match, use [selector](/docs/api/parameters/markdown/selector).
