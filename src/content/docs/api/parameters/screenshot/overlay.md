---
title: 'screenshot › overlay'
description: 'Create professional screenshot compositions with customizable browser overlays and backgrounds.'
---

import { MultiCodeEditorInteractive } from 'components/markdown/MultiCodeEditorInteractive'
import { Type } from 'components/markdown/Type'

Type: <Type children='<object>'/>

It creates a beauty [screenshot](/docs/api/parameters/screenshot) composition using a browser overlay over the target [url](/docs/api/parameters/url).

<Image src="/images/overlay.png" />

<MultiCodeEditorInteractive mqlCode={{
    url: 'https://www.apple.com/music',
    screenshot: {
  overlay: {
    background: 'linear-gradient(225deg, #FF057C 0%, #8D0B93 50%, #321575 100%)',
    browser: 'dark'
  }
}
  }} />

<H5 forwardedAs='h2'>browser</H5>

An overlay is specified as `browser` theme, being <Type children="'light'"/>` and <Type children="'dark'"/> supported.

<H5 forwardedAs='h2'>background</H5>

Additionally, you can set a `background`, which can be:

- A hex, `rgb()`, `rgba()`, `hsl()`, `hsla()` or named color (e.g., `'#F76698'`).
- A single `linear-gradient` with at least two colors (e.g., `'linear-gradient(0deg, #330867 0%, #30CFD0 100%)'`). Color stop positions are optional. When you set them, use percentages.
- An `http` or `https` image URL (e.g., `'https://picsum.photos/1920/1080'`). The URL must return an image, or the request fails.

Other values fail with [EINVALOVERLAYBG](/docs/api/basics/error-codes#einvaloverlaybg). That includes `radial-gradient`, `conic-gradient`, repeating gradients, `oklch()`, `hwb()` and `data:` URIs.

Inside `rgb()` and `hsl()`, write the `rgb()` channels and any alpha as numbers, such as `rgba(247, 102, 152, 0.5)`, and the hue without a unit or a minus sign. Percentage `rgb()` channels, percentage alpha, the slash alpha syntax, such as `rgb(0 0 0 / 50%)`, and hues such as `120deg` also fail.
