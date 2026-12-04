---
title: 'pdf › headerTemplate'
description: 'Set the HTML printed at the top of every page of a PDF generated from any URL, with the page title, the date, the URL or page numbers.'
---

import { MultiCodeEditorInteractive } from 'components/markdown/MultiCodeEditorInteractive'
import { Type } from 'components/markdown/Type'

Type: <Type children='<string>'/><br/>

It sets the HTML printed at the top of every page of the [pdf](/docs/api/parameters/pdf) over the target [url](/docs/api/parameters/url).

<MultiCodeEditorInteractive mqlCode={{ url: 'https://rauchg.com/2014/7-principles-of-rich-web-applications', pdf: { displayHeaderFooter: true, margin: '2cm', headerTemplate: '<div style="font-size:10px;width:100%;text-align:center"><span class="title"></span></div>' }, meta: false }} />

The template is printed only when [displayHeaderFooter](/docs/api/parameters/pdf/displayHeaderFooter) is `true`.

An element with one of these classes is filled with the value it names:

- <Type children="'date'"/>: the date the PDF was printed.
- <Type children="'title'"/>: the title of the page.
- <Type children="'url'"/>: the URL of the page.
- <Type children="'pageNumber'"/>: the number of the current page.
- <Type children="'totalPages'"/>: the number of pages in the document.

The template does not inherit the styles of the page, and its default font size is very small. Set the font size and any other style inline, or in a `<style>` tag inside the template.

A template cannot load a stylesheet. A template with a `<link rel="stylesheet">` tag fails with [EINVALQUERY](/docs/api/basics/error-codes#einvalquery).
