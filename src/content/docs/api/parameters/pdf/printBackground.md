---
title: 'pdf › printBackground'
description: 'Keep or drop the background colors and images of the target URL in its PDF, for a print-friendly document.'
---

import { MultiCodeEditorInteractive } from 'components/markdown/MultiCodeEditorInteractive'
import { Type } from 'components/markdown/Type'

Type: <Type children='<boolean>'/><br/>
Default: <Type children='true'/>

It prints the background colors and images of the target [url](/docs/api/parameters/url) in the [pdf](/docs/api/parameters/pdf).

<MultiCodeEditorInteractive mqlCode={{ url: 'https://rauchg.com/2014/7-principles-of-rich-web-applications', pdf: { printBackground: false }, meta: false }} />

The default is `true`, so the backgrounds the page declares are printed. Set it to `false` for a print-friendly document: the backgrounds are dropped and the content on top of them stays. The page is printed with the [print media type](/docs/api/parameters/mediaType), so its print CSS can still change the layout.
