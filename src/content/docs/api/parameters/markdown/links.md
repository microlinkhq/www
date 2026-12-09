---
title: 'markdown › links'
description: 'Keep the text of each link and drop its URL from the Markdown of a page, so the content uses fewer tokens.'
---

import { MultiCodeEditorInteractive } from 'components/markdown/MultiCodeEditorInteractive'
import { Type } from 'components/markdown/Type'

Type: <Type children='<boolean>'/><br/>
Default: <Type children='true'/>

It sets whether the [markdown](/docs/api/parameters/markdown) of the target [url](/docs/api/parameters/url) keeps the URL of each link.

By default, a link is `[text](url)`. Set it to `false` to keep the text alone:

<MultiCodeEditorInteractive mqlCode={{ url: 'https://docs.stripe.com/api', markdown: { selector: 'main', links: false }, meta: false }} />

```markdown
The Stripe API is organized around REST. Our API has predictable resource-oriented URLs, ...
```

```bash
https://api.microlink.io?url=https://docs.stripe.com/api&markdown.selector=main&markdown.links=false&meta=false
```

The links of the [table of contents](/docs/api/parameters/markdown/toc) lose their URL too.
