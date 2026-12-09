---
title: 'markdown › images'
description: 'Remove images from the Markdown of a page, to keep only the text an LLM or a search index needs.'
---

import { MultiCodeEditorInteractive } from 'components/markdown/MultiCodeEditorInteractive'
import { Type } from 'components/markdown/Type'

Type: <Type children='<boolean>'/><br/>
Default: <Type children='true'/>

It sets whether the [markdown](/docs/api/parameters/markdown) of the target [url](/docs/api/parameters/url) keeps its images.

By default, every image becomes `![alt](url)`. Set it to `false` to remove them:

<MultiCodeEditorInteractive mqlCode={{ url: 'https://en.wikipedia.org/wiki/Markdown', markdown: { selector: 'main', images: false }, meta: false }} />

```bash
https://api.microlink.io?url=https://en.wikipedia.org/wiki/Markdown&markdown.selector=main&markdown.images=false&meta=false
```
