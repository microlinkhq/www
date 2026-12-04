---
title: 'pdf › footerTemplate'
description: 'Set the HTML printed at the bottom of every page of a PDF generated from any URL, such as page numbers like 3/14, the date or the URL.'
---

import { MultiCodeEditorInteractive } from 'components/markdown/MultiCodeEditorInteractive'
import { Type } from 'components/markdown/Type'

Type: <Type children='<string>'/><br/>

It sets the HTML printed at the bottom of every page of the [pdf](/docs/api/parameters/pdf) over the target [url](/docs/api/parameters/url).

<MultiCodeEditorInteractive mqlCode={{ url: 'https://rauchg.com/2014/7-principles-of-rich-web-applications', pdf: { displayHeaderFooter: true, margin: '2cm', footerTemplate: '<div style="font-size:10px;width:100%;text-align:center"><span class="pageNumber"></span>/<span class="totalPages"></span></div>' }, meta: false }} />

The template is printed only when [displayHeaderFooter](/docs/api/parameters/pdf/displayHeaderFooter) is `true`.

It accepts the same classes as [headerTemplate](/docs/api/parameters/pdf/headerTemplate): <Type children="'date'"/>, <Type children="'title'"/>, <Type children="'url'"/>, <Type children="'pageNumber'"/> and <Type children="'totalPages'"/>. Page numbers count the whole document, also when [pageRanges](/docs/api/parameters/pdf/pageRanges) prints only part of it.

Set the font size inline or in a `<style>` tag inside the template, since its default is very small. A template cannot load a stylesheet: a `<link rel="stylesheet">` tag fails with [EINVALQUERY](/docs/api/basics/error-codes#einvalquery).
