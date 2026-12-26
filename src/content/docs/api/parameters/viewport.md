---
title: 'viewport'
description: 'Customize the browser visible area and device capabilities to control how a website is rendered.'
---

import { MultiCodeEditorInteractive } from 'components/markdown/MultiCodeEditorInteractive'
import { Figcaption } from 'components/markdown/Figcaption'
import { Type } from 'components/markdown/Type'

Type: <Type children='<object>'/>

It sets browser visible area settings and device capabilities over the target [url](/docs/api/parameters/url).

![](/images/viewport.png)

<MultiCodeEditorInteractive mqlCode={{
    url: 'https://en.wikipedia.org/wiki/Bob_Dylan',
    screenshot: true,
  viewport: {
    width: 640,
    height: 400,
    deviceScaleFactor: 2,
    isMobile: true
  }
  }} />

<Figcaption>Establishing a custom viewport.</Figcaption>

The default viewport values are provided by the default [device](/docs/api/parameters/device). The viewport should be defined by:

- `width` <Type children='<number>'/>: The page width in pixels
- `height` <Type children='<number>'/>: The page height in pixels.
- `deviceScaleFactor` <Type children='<number>'/>: Specify device scale factor. The screenshot is `width` × `deviceScaleFactor` pixels wide; a value below 1 gives a smaller image of the same layout, such as a thumbnail.
- `isMobile` <Type><Type children='<boolean>'/></Type>: Whether the meta viewport tag is taken into account.
- `hasTouch` <Type><Type children='<boolean>'/></Type>: Specifies if viewport supports touch events.
- `isLandscape` <Type><Type children='<boolean>'/></Type>: Specifies if viewport is in landscape mode.

If you just provide an incomplete set of viewport values, they will be merged with the default values:

<MultiCodeEditorInteractive mqlCode={{
    url: 'https://en.wikipedia.org/wiki/Bob_Dylan',
    screenshot: true,
  viewport: {
    deviceScaleFactor: 0.5
  }
  }} />

<Figcaption>Using the default viewport with lower device scale factor.</Figcaption>

## In functions

The page a [function](/docs/api/parameters/function) receives has the size of the `viewport`:

<MultiCodeEditorInteractive mqlCode={{
  apiKey: 'YOUR_API_TOKEN',
  url: 'https://example.com',
  meta: false,
  viewport: { width: 500, height: 700 },
  function: '({ page }) => page.evaluate(() => window.innerWidth)'
}} />

<Figcaption children="The function returns 500, the width of the viewport." />

Without a `viewport`, that page is 1280×800 with a `deviceScaleFactor` of 2.

See [device](/docs/api/parameters/device) for using viewport presets.
