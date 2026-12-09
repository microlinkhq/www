---
title: 'markdown › toc'
description: 'Skip the table of contents that opens the Markdown of a page with headings, and keep only the content.'
---

import { MultiCodeEditorInteractive } from 'components/markdown/MultiCodeEditorInteractive'
import { Type } from 'components/markdown/Type'

Type: <Type children='<boolean>'/><br/>
Default: <Type children='true'/>

It sets whether the [markdown](/docs/api/parameters/markdown) of the target [url](/docs/api/parameters/url) opens with a table of contents.

When the page has headings, the Markdown starts with a `## Table of Contents` list that links to each one. Set it to `false` to skip it:

<MultiCodeEditorInteractive mqlCode={{ url: 'https://docs.stripe.com/api', markdown: { toc: false }, meta: false }} />

```bash
https://api.microlink.io?url=https://docs.stripe.com/api&markdown.toc=false&meta=false
```

[chunk](/docs/api/parameters/markdown/chunk) always leaves the table of contents out, so `toc: true` with `chunk` answers [EINVALDATA](/docs/api/basics/error-codes#einvaldata).
