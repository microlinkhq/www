---
title: 'adblock'
description: 'Block ads, trackers, and third-party cookie banners in screenshots, PDFs, and other Microlink API requests. Enabled by default.'
---

import { MultiCodeEditorInteractive } from 'components/markdown/MultiCodeEditorInteractive'
import { Type } from 'components/markdown/Type'

Type: <Type children='<boolean>'/><br/>
Default: <Type children='true'/>

It blocks third-party requests for ads, trackers, and cookie consent services on the target [url](/docs/api/parameters/url).

<MultiCodeEditorInteractive 
  mqlCode={{ url: 'https://www.youtube.com', adblock: true }} 
/>

These requests slow down the response and can cover the page with cookie banners.

The adblock engine is powered by [Cliqz](https://github.com/cliqz-oss/adblocker).

## Take a screenshot without ads or cookie banners

Add [screenshot](/docs/api/parameters/screenshot) to your request. `adblock` is on by default, so you don't need to set it:

<MultiCodeEditorInteractive 
  mqlCode={{ url: 'https://www.ft.com', screenshot: true }} 
/>

## Remove remaining banners

`adblock` doesn't block a banner built into the site's own code. Use one of these parameters instead:

- [click](/docs/api/parameters/click) clicks the banner's accept or close button.
- [styles](/docs/api/parameters/styles) hides the banner with CSS.

For complete examples, see [how to take a screenshot without cookie banners or ads](/use-cases/website-screenshot/block-cookie-banners-and-ads).

## Turn off adblock

Set `adblock` to `false` to let the page load its ads, trackers, and cookie consent services:

<MultiCodeEditorInteractive 
  mqlCode={{ url: 'https://www.ft.com', screenshot: true, adblock: false }} 
/>
