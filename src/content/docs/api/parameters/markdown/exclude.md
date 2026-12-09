---
title: 'markdown › exclude'
description: 'Remove cookie banners, navigation, footers, or any element you name with CSS selectors before converting a page into Markdown.'
---

import { MultiCodeEditorInteractive } from 'components/markdown/MultiCodeEditorInteractive'
import { Type, TypeContainer } from 'components/markdown/Type'

Type: <TypeContainer><Type children='<string>'/> | <Type children='<string[]>'/></TypeContainer>

It removes the elements matching the given [CSS selectors](https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_Selectors) before the [markdown](/docs/api/parameters/markdown) conversion over the target [url](/docs/api/parameters/url).

<MultiCodeEditorInteractive mqlCode={{ url: 'https://docs.stripe.com/api', markdown: { selector: 'main', exclude: ['nav', 'footer'] }, meta: false }} />

Use it to drop what is not content, such as cookie banners, navigation, or footers. Pass one selector as a <Type children='<string>'/>, or up to 50 as a list. In raw query strings, separate them with commas, such as `markdown.exclude=nav,footer`.

With [selector](/docs/api/parameters/markdown/selector) or [selectorAll](/docs/api/parameters/markdown/selectorAll), write them relative to the selected element: only the elements inside it are removed.
