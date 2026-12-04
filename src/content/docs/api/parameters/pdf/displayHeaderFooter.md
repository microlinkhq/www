---
title: 'pdf › displayHeaderFooter'
description: 'Print a header and a footer on every page of a PDF generated from any URL, with the page title, the date or page numbers such as 3/14.'
---

import { MultiCodeEditorInteractive } from 'components/markdown/MultiCodeEditorInteractive'
import { Type } from 'components/markdown/Type'

Type: <Type children='<boolean>'/><br/>
Default: <Type children='false'/>

It prints a header and a footer on every page of the [pdf](/docs/api/parameters/pdf) over the target [url](/docs/api/parameters/url).

<MultiCodeEditorInteractive mqlCode={{ url: 'https://rauchg.com/2014/7-principles-of-rich-web-applications', pdf: { displayHeaderFooter: true, margin: '2cm', headerTemplate: '<div style="font-size:10px;width:100%;text-align:center"><span class="title"></span></div>', footerTemplate: '<div style="font-size:10px;width:100%;text-align:center"><span class="pageNumber"></span>/<span class="totalPages"></span></div>' }, meta: false }} />

Set what each one prints with [headerTemplate](/docs/api/parameters/pdf/headerTemplate) and [footerTemplate](/docs/api/parameters/pdf/footerTemplate). Both are ignored unless `displayHeaderFooter` is `true`.

The header and the footer are printed inside the page [margin](/docs/api/parameters/pdf/margin). Set a margin large enough to hold them, such as `'2cm'`. With a small margin, the page content covers them.

Page numbers count the whole document. With [pageRanges](/docs/api/parameters/pdf/pageRanges) set to `'3-5'` on a 14 page document, the footer of the first printed page reads `3/14`.
