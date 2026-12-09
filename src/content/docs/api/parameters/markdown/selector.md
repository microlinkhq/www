---
title: 'markdown › selector'
description: 'Convert only the part of a page you need into Markdown, such as the main content or the article body, with a CSS selector.'
---

import { MultiCodeEditorInteractive } from 'components/markdown/MultiCodeEditorInteractive'
import { Type } from 'components/markdown/Type'

Type: <Type children='<string>'/>

It converts only the first element matching the given [CSS selector](https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_Selectors) for the [markdown](/docs/api/parameters/markdown) over the target [url](/docs/api/parameters/url).

<MultiCodeEditorInteractive mqlCode={{ url: 'https://docs.stripe.com/api', markdown: { selector: 'main' }, meta: false }} />

Scoping the conversion to the content, such as `main` or `article`, leaves out the navigation, sidebars, and footer around it, so the Markdown is shorter and costs fewer tokens.

A selector that matches nothing returns `null` for the field. To convert every match, use [selectorAll](/docs/api/parameters/markdown/selectorAll). To remove elements inside the selected one, use [exclude](/docs/api/parameters/markdown/exclude).
