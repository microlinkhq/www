---
title: 'markdown › toc'
description: 'Skip the table of contents that opens the Markdown of a page with headings, and keep only the content.'
---

import { MultiCodeEditorInteractive } from 'components/markdown/MultiCodeEditorInteractive'
import { Type } from 'components/markdown/Type'

Type: <Type children='<boolean>'/><br/>
Default: <Type children='true'/>

It sets whether the [markdown](/docs/api/parameters/markdown) over the target [url](/docs/api/parameters/url) opens with a table of contents.

<MultiCodeEditorInteractive mqlCode={{ url: 'https://docs.stripe.com/api', markdown: { toc: false }, meta: false }} />

When the page has headings, the Markdown starts with a `## Table of Contents` list that links to each one. Set it to `false` to skip it.

[chunk](/docs/api/parameters/markdown/chunk) always leaves the table of contents out, so `toc: true` with `chunk` fails with [EINVALDATA](/docs/api/basics/error-codes#einvaldata).
