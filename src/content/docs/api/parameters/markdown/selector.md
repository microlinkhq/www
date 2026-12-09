---
title: 'markdown › selector'
description: 'Convert only the part of a page you need into Markdown, such as the main content or the article body, with a CSS selector.'
---

import { MultiCodeEditorInteractive } from 'components/markdown/MultiCodeEditorInteractive'
import { Type } from 'components/markdown/Type'

Type: <Type children='<string>'/>

It converts only the first element matching this CSS selector of the target [url](/docs/api/parameters/url) into [markdown](/docs/api/parameters/markdown), such as `main` or `article`.

<MultiCodeEditorInteractive mqlCode={{ url: 'https://docs.stripe.com/api', markdown: { selector: 'main' }, meta: false }} />

Scoping the conversion leaves out the navigation, sidebars, and footer around the content, so the Markdown is shorter and costs fewer tokens.

```bash
https://api.microlink.io?url=https://docs.stripe.com/api&markdown.selector=main&meta=false
```

A selector that matches nothing returns `null` for the field.

To convert every element matching a selector, use [selectorAll](/docs/api/parameters/markdown/selectorAll). To remove elements inside the selected one, use [exclude](/docs/api/parameters/markdown/exclude).
