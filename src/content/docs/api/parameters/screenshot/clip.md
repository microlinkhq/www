---
title: 'screenshot › clip'
description: 'Capture one rectangle of a web page as a screenshot by giving its position and size in CSS pixels. Use clip to crop any region of the page, not only the visible viewport.'
---

import { MultiCodeEditorInteractive } from 'components/markdown/MultiCodeEditorInteractive'
import { Type } from 'components/markdown/Type'

Type: <Type children='<object>'/>

It captures the rectangle `{ x, y, width, height }` of the page for the [screenshot](/docs/api/parameters/screenshot) over the target [url](/docs/api/parameters/url).

<MultiCodeEditorInteractive mqlCode={{ url: 'https://microlink.io', screenshot: { clip: { x: 0, y: 600, width: 1280, height: 480 } } }} />

The four values are CSS pixels:

- `x` and `y` are the top-left corner of the rectangle, measured from the top-left corner of the page. Both must be `0` or more.
- `width` and `height` are the size of the rectangle. Both must be more than `0`.

The position is relative to the page, not to the browser window, so a rectangle can start below the first screen. On the default 800 pixels tall [viewport](/docs/api/parameters/viewport), `y: 3000` captures a part of the page you would only see after scrolling.

The `width` and `height` in the response are those of the image, which is the rectangle multiplied by the device scale factor. The default [device](/docs/api/parameters/device) has a device scale factor of 2, so a 1280 by 480 rectangle returns a 2560 by 960 image.

## Limits

A clip covers at most 40,000,000 device pixels, counted as `width` × `height` × the device scale factor squared. At the default scale factor of 2 that is 10,000,000 CSS pixels, such as 1280 by 7,800. A larger rectangle fails with `EINVALQUERY`.

`clip` cannot be combined with [fullPage](/docs/api/parameters/screenshot/fullPage), [element](/docs/api/parameters/screenshot/element) or [animated](/docs/api/parameters/screenshot/animated). Turning any of them on together with `clip`, or a `clip` that is not exactly `{ x, y, width, height }` with valid values, fails with `EINVALQUERY` and a 400.

To capture one DOM node without measuring it, use [element](/docs/api/parameters/screenshot/element) instead.
