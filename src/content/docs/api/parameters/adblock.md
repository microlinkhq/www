---
title: 'adblock'
description: 'Block ads and trackers, and dismiss recognized cookie banners, in screenshots, PDFs, and other browser-rendered requests. Enabled by default.'
---

import { MultiCodeEditorInteractive } from 'components/markdown/MultiCodeEditorInteractive'
import { Type } from 'components/markdown/Type'

Type: <Type children='<boolean>'/><br/>
Default: <Type children='true'/>

When a browser renders the target [url](/docs/api/parameters/url), `adblock` blocks third-party requests for ads, trackers, and cookie consent services. It also dismisses the cookie banners that it recognizes. It has no effect on requests that don't use a browser. See [prerender](/docs/api/parameters/prerender).

<MultiCodeEditorInteractive 
  mqlCode={{ url: 'https://www.youtube.com', adblock: true }} 
/>

The blocked requests can slow down the response and cover the page with ads and cookie banners.

[Ghostery](https://github.com/ghostery/adblocker) powers the request blocking, and DuckDuckGo’s [autoconsent](https://github.com/duckduckgo/autoconsent) dismisses the banners.

## Take a screenshot without ads or cookie banners

Add [screenshot](/docs/api/parameters/screenshot) to your request. `adblock` is on by default, so you don't need to set it:

<MultiCodeEditorInteractive 
  mqlCode={{ url: 'https://www.gov.uk', screenshot: true }} 
/>

## Remove remaining banners

`adblock` can't recognize every cookie banner. If one remains, use one of these parameters:

- [click](/docs/api/parameters/click) clicks the banner's accept or close button.
- [styles](/docs/api/parameters/styles) hides the banner with CSS.

For complete examples, see [how to take a screenshot without cookie banners or ads](/use-cases/website-screenshot/block-cookie-banners-and-ads).

## Turn off adblock

Set `adblock` to `false` to let the page load its ads, trackers, and cookie consent services, and to leave its cookie banners open:

<MultiCodeEditorInteractive 
  mqlCode={{ url: 'https://www.gov.uk', screenshot: true, adblock: false }} 
/>
