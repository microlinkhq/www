---
title: 'markdown › selector'
description: 'Convert only the part of a page you need into Markdown, such as the main content or the article body, with a CSS selector.'
---

import { MultiCodeEditorInteractive } from 'components/markdown/MultiCodeEditorInteractive'
import { Type } from 'components/markdown/Type'

Type: <Type children='<string>'/>

It converts only the first element matching the given [CSS selector](https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_Selectors) for the [markdown](/docs/api/parameters/markdown) over the target [url](/docs/api/parameters/url).

<MultiCodeEditorInteractive mqlCode={{ url: 'https://docs.stripe.com/api', markdown: { selector: 'main' }, meta: false }} />

Point it at the content, such as `main` or `article`. The navigation, sidebars, and footer around it are left out, so the Markdown is shorter and costs fewer tokens.

When nothing matches, the field is `null`.

To convert every match instead of the first one, use [selectorAll](/docs/api/parameters/markdown/selectorAll).
