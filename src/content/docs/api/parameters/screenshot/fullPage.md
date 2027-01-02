---
title: 'screenshot › fullPage'
description: 'Capture a high-resolution screenshot of the entire scrollable content of a website. Use the fullPage parameter to render the complete layout of a URL.'
---

import { MultiCodeEditorInteractive } from 'components/markdown/MultiCodeEditorInteractive'
import { Type } from 'components/markdown/Type'

Type: <Type children='<boolean>'/><br/>
Default: <Type children='false'/>

Set `fullPage` to `true` to take a [screenshot](/docs/api/parameters/screenshot) of the whole page at the target [url](/docs/api/parameters/url), not only the part that fits in the browser window. Microlink runs the browser, so you don't need to run your own.

<MultiCodeEditorInteractive mqlCode={{ url: 'https://microlink.io/use-cases', screenshot: { fullPage: true } }} />

The request usually takes longer than a default screenshot because the browser scrolls before the capture. A page too tall to scroll and capture in the time left fails with [ESCREENSHOTTOOLARGE](/docs/api/basics/error-codes#escreenshottoolarge). To try it without code, use the [full-page screenshot tool](/tools/website-screenshot/full-page). For more options, read the [screenshot guide](/docs/guides/screenshot).

## How it loads lazy content

Many pages load images only when you scroll to them. Microlink captures those pages in three steps:

1. It loads the page and applies your [waitUntil](/docs/api/parameters/waitUntil), [waitForSelector](/docs/api/parameters/waitForSelector), and [waitForTimeout](/docs/api/parameters/waitForTimeout) options.
2. It scrolls down about one screen at a time.
3. It returns to the top, waits briefly for new content, and captures the page.

Some lazy content can still be missing:

- **Slow images.** The wait in step 3 is short. The options in step 1 run before the scroll, so they can't wait for images that the scroll loads.
- **Blank first screen.** With the default `waitUntil: 'auto'`, Microlink checks whether the first screen is all white. If it stays white, the image can miss content or show only that screen. If the page is still loading, use `waitForSelector` to wait for its content. If the first screen is meant to be white, set `waitUntil` to `'load'` to skip the check.
- **Infinite scroll.** The scroll stops at the end of the content loaded so far, or when its time runs out. If the page keeps growing, the request can fail with [ESCREENSHOTTOOLARGE](/docs/api/basics/error-codes#escreenshottoolarge) or [time out](/docs/api/parameters/timeout).
- **Scrolling areas.** If parts of the page scroll on their own, such as a sidebar, Microlink can scroll and expand the tallest one instead of scrolling the window. If images elsewhere are missing, use [styles](/docs/api/parameters/styles) to set `overflow: hidden !important` on each sidebar or panel that scrolls on its own. Don't set it on the area with the main content, because that can cut off the image.

## Combine it with other options

Use [device](/docs/api/parameters/device) or [viewport](/docs/api/parameters/viewport) to set the page width, and [type](/docs/api/parameters/screenshot/type) to choose PNG, JPEG or WebP. This example takes a mobile screenshot as a JPEG:

<MultiCodeEditorInteractive mqlCode={{ url: 'https://microlink.io/use-cases', device: 'iPhone 15', screenshot: { fullPage: true, type: 'jpeg' } }} />

Some screenshot options don't combine well with `fullPage`:

- [animated](/docs/api/parameters/screenshot/animated) records the browser window, not the whole page.
- [element](/docs/api/parameters/screenshot/element) is ignored. To capture one section, use `element` without `fullPage`.
- [clip](/docs/api/parameters/screenshot/clip) fails with `EINVALQUERY`. A clip already reaches below the first screen, so use it without `fullPage`.
- [overlay](/docs/api/parameters/screenshot/overlay) fails with `EINVALQUERY` when the screenshot is larger than the overlay background. Unless you use an image, the background is sized for the browser window, so a much taller page doesn't fit.

## Image size and fixed elements

A full-page capture has at most about 40 million pixels, in every format. Microlink scales down larger pages to fit. The default device has a device scale factor of 2, so this happens when a page 1,280 CSS pixels wide is taller than about 7,800 CSS pixels.

A WebP also holds at most 16,383 pixels a side and a JPEG at most 65,535 (65,500 in some captures, such as with [overlay](/docs/api/parameters/screenshot/overlay)): a page taller than that after scaling fails with [EIMAGESIZE](/docs/api/basics/error-codes#eimagesize). Use PNG for a page too tall for WebP or JPEG. For one too tall for WebP, JPEG also works when both sides are at most 65,500 pixels. With [overlay](/docs/api/parameters/screenshot/overlay), use PNG and drop the overlay.

`fullPage` doesn't hide fixed or sticky elements. A bar fixed to the bottom of the window can cover content partway down the image. Use [styles](/docs/api/parameters/styles) to hide it.
