---
title: 'markdown › exclude'
description: 'Remove cookie banners, navigation, footers, or any element you name with CSS selectors before converting a page into Markdown.'
---

import { MultiCodeEditorInteractive } from 'components/markdown/MultiCodeEditorInteractive'
import { Type, TypeContainer } from 'components/markdown/Type'

Type: <TypeContainer><Type children='<string>'/> | <Type children='<string[]>'/></TypeContainer>

It removes the elements matching these CSS selectors from the target [url](/docs/api/parameters/url) before the [markdown](/docs/api/parameters/markdown) conversion, such as cookie banners, navigation, or footers.

<MultiCodeEditorInteractive mqlCode={{ url: 'https://docs.stripe.com/api', markdown: { selector: 'main', exclude: ['nav', 'footer'] }, meta: false }} />

Pass one selector as a <Type children='<string>'/>, or up to 50 as a list. In a raw URL, separate them with commas:

```bash
https://api.microlink.io?url=https://docs.stripe.com/api&markdown.selector=main&markdown.exclude=nav,footer&meta=false
```

With [selector](/docs/api/parameters/markdown/selector) or [selectorAll](/docs/api/parameters/markdown/selectorAll), write them relative to the selected element: only the elements inside it are removed.
