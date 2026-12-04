---
title: 'pdf › preferCSSPageSize'
description: 'Use the page size declared by the CSS @page rule of the target URL for its PDF, instead of the format, width and height parameters.'
---

import { MultiCodeEditorInteractive } from 'components/markdown/MultiCodeEditorInteractive'
import { Type } from 'components/markdown/Type'

Type: <Type children='<boolean>'/><br/>
Default: <Type children='false'/>

It uses the page size the target [url](/docs/api/parameters/url) declares in its CSS `@page` rule for the [pdf](/docs/api/parameters/pdf).

<MultiCodeEditorInteractive mqlCode={{ url: 'https://rauchg.com/2014/7-principles-of-rich-web-applications', pdf: { preferCSSPageSize: true }, meta: false }} />

When it is `true`, a `@page { size: … }` rule on the page wins over [format](/docs/api/parameters/pdf/format), [width](/docs/api/parameters/pdf/width) and [height](/docs/api/parameters/pdf/height). A page without that rule keeps the size those parameters set.
