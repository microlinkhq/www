---
title: 'screenshot › fullPage'
description: 'Capture a high-resolution screenshot of the entire scrollable content of a website. Use the fullPage parameter to render the complete layout of a URL.'
---

import { MultiCodeEditorInteractive } from 'components/markdown/MultiCodeEditorInteractive'
import { Type } from 'components/markdown/Type'

Type: <Type children='<boolean>'/><br/>
Default: <Type children='false'/>

Set `fullPage` to `true` to take a [screenshot](/docs/api/parameters/screenshot) of the whole page at the target [url](/docs/api/parameters/url), not only the part that fits in the browser window. Microlink runs the browser, so you don't need to run your own.

<MultiCodeEditorInteractive mqlCode={{ url: 'https://microlink.io/recipes', screenshot: { fullPage: true } }} />

The request takes longer than a default screenshot because the browser scrolls before the capture. To try it without code, use the [full-page screenshot tool](/tools/website-screenshot/full-page). For more options, read the [screenshot guide](/docs/guides/screenshot).

## How it loads lazy content

Many pages load images only when you scroll to them. Microlink captures those pages in three steps:

1. It loads the page and applies your [waitUntil](/docs/api/parameters/waitUntil), [waitForSelector](/docs/api/parameters/waitForSelector), and [waitForTimeout](/docs/api/parameters/waitForTimeout) options.
2. When the first screen is ready, it scrolls down about one screen at a time.
3. It returns to the top, waits briefly for new content, and captures the page.

Some lazy content can still be missing:

- **Slow images.** The wait in step 3 is short. The options in step 1 run before the scroll, so they can't wait for images that the scroll loads.
- **Infinite scroll.** The scroll stops at the end of the content loaded so far, or when its time runs out. If the page keeps growing, the request can [time out](/docs/api/parameters/timeout).
- **Scrolling areas.** If an area such as a sidebar scrolls on its own, Microlink can scroll and expand that area instead of scrolling the window. If images elsewhere are missing, use [styles](/docs/api/parameters/styles) to set `overflow: visible !important` on that area.

## Combine it with other options

Use [device](/docs/api/parameters/device) or [viewport](/docs/api/parameters/viewport) to set the page width, and [type](/docs/api/parameters/screenshot/type) to choose PNG or JPEG. This example takes a mobile screenshot as a JPEG:

<MultiCodeEditorInteractive mqlCode={{ url: 'https://microlink.io/recipes', device: 'iPhone 15', screenshot: { fullPage: true, type: 'jpeg' } }} />

These screenshot options don't combine well with `fullPage`:

- [element](/docs/api/parameters/screenshot/element) is ignored. To capture one section, use `element` without `fullPage`.
- [overlay](/docs/api/parameters/screenshot/overlay) fails with `EINVALQUERY` when the screenshot is larger than the overlay background. Color and gradient backgrounds are sized for the browser window, so a much taller page doesn't fit.

## Image size and fixed elements

A full-page image has at most about 40 million pixels. Microlink scales down larger pages to fit. With the default device, this happens when a 1,280-pixel-wide page is taller than about 7,800 pixels.

Microlink doesn't hide fixed or sticky elements. A bar fixed to the bottom of the window can cover content partway down the image. Use [styles](/docs/api/parameters/styles) to hide it.
