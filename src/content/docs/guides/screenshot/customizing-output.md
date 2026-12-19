---
title: 'Screenshot: Customizing output'
description: 'Control what your Microlink screenshot captures and how it looks. Full-page mode, element targeting, region clipping, thumbnails, format selection, transparent backgrounds, browser overlays, and code themes.'
---

import { Figcaption } from 'components/markdown/Figcaption'
import { MultiCodeEditorInteractive } from 'components/markdown/MultiCodeEditorInteractive'
import { Link } from 'components/elements/Link'

Once you have a working screenshot, the next step is deciding what to capture and how polished the final image should look. All of these options live under the `screenshot` object.

## Full-page screenshots

Set `screenshot.fullPage` to capture the entire scrollable content of a page instead of just the visible viewport:

<MultiCodeEditorInteractive height={220} mqlCode={{ url: 'https://microlink.io/use-cases', screenshot: { fullPage: true }, meta: false }} />

<Figcaption>Full-page screenshots stitch together the entire scrollable area. Response time is longer for tall pages.</Figcaption>

This is ideal for landing pages, long articles, and changelog pages. To try it on any URL without code, use the [full page screenshot tool](/tools/website-screenshot/full-page). If you only need one section of a page, `screenshot.element` is usually faster and produces a smaller image. See the <Link href='/docs/api/parameters/screenshot/fullPage' children='fullPage reference' /> for details.

## Targeting a specific element

Use `screenshot.element` with a CSS selector to crop the output to one DOM node:

<MultiCodeEditorInteractive height={230} mqlCode={{ url: 'https://codepen.io/fossheim/full/oNjxrZa', screenshot: { element: '#result-iframe-wrap' }, meta: false }} />

<Figcaption>The API waits for the element to appear and become visible before capturing.</Figcaption>

This is the best option for widgets, charts, hero sections, pricing tables, or embedded components. Unlike `scroll`, which repositions the viewport, `element` changes the captured area itself.

## Capturing a region

Use `screenshot.clip` to capture a rectangle of the page, given as `{ x, y, width, height }` in CSS pixels from the top-left corner of the page:

<MultiCodeEditorInteractive height={250} mqlCode={{ url: 'https://microlink.io', screenshot: { clip: { x: 0, y: 600, width: 1280, height: 480 } }, meta: false }} />

<Figcaption>The rectangle can start below the first screen: the position is measured on the page, not the browser window.</Figcaption>

Reach for it when you know the coordinates, such as a fixed banner slot or a band of a long page. When the area is a DOM node, `element` finds it for you. `clip` cannot be combined with `fullPage`, `element` or `animated`. See the <Link href='/docs/api/parameters/screenshot/clip' children='clip reference' /> for the limits.

## Thumbnails

A screenshot is `viewport.width` × `deviceScaleFactor` pixels wide. To get a smaller image of the same page, lower `deviceScaleFactor` below 1 instead of narrowing the viewport. For a 200px wide thumbnail of the default 1280px viewport, use 200 / 1280 = `0.15625`:

<MultiCodeEditorInteractive height={250} mqlCode={{ url: 'https://microlink.io', screenshot: true, viewport: { deviceScaleFactor: 0.15625 }, meta: false }} />

<Figcaption>A 200×125 thumbnail of the desktop layout.</Figcaption>

The page is still laid out at 1280px, so the thumbnail shows the desktop design scaled down. A narrower `viewport.width` would instead lay the page out at that width, which usually switches it to its mobile layout.

## Output format

PNG is the default. Switch to JPEG when you care more about file size than lossless quality or transparency, or to WebP for a smaller file that keeps transparency:

<MultiCodeEditorInteractive height={220} mqlCode={{ url: 'https://github.com/microlinkhq', screenshot: { type: 'jpeg' }, meta: false }} />

<Figcaption><code>screenshot.type</code> controls the generated asset format. When that asset is later served through the Microlink CDN, compatible browsers may still receive an optimized format such as WebP.</Figcaption>

| Format | Best for | Transparency |
|--------|----------|:------------:|
| `png`  | Lossless quality, transparent backgrounds | Yes |
| `jpeg` | Smaller file size, photos | No |
| `webp` | Smaller file size with transparency | Yes |

With JPEG or WebP, set <Link href='/docs/api/parameters/screenshot/quality' children='screenshot.quality' /> (`0`–`100`, default `80`) to trade file size for visual fidelity:

<MultiCodeEditorInteractive height={230} mqlCode={{ url: 'https://github.com/microlinkhq', screenshot: { type: 'jpeg', quality: 50 }, meta: false }} />

## Transparent backgrounds

Remove the default white background with `screenshot.omitBackground`:

<MultiCodeEditorInteractive height={220} mqlCode={{ url: 'https://example.com', screenshot: { omitBackground: true }, meta: false }} />

<Figcaption>Combine with <code>type: 'png'</code> (the default). JPEG does not support transparency.</Figcaption>

This is useful when the target page has transparent or semi-transparent areas and you want to preserve them, for example when capturing a logo or UI component to composite over a custom background.

## Browser overlay

The `screenshot.overlay` parameter wraps your screenshot in a realistic browser chrome, creating polished compositions for marketing materials, blog posts, or social cards:

<MultiCodeEditorInteractive height={275} mqlCode={{
  url: 'https://microlink.io',
  screenshot: {
    overlay: {
      background: 'linear-gradient(225deg, #FF057C 0%, #8D0B93 50%, #321575 100%)',
      browser: 'dark'
    }
  },
  meta: false
}} />

<Figcaption>The overlay adds a browser window frame around your screenshot with a custom background.</Figcaption>

The `overlay` object accepts two properties:

- **`browser`**: the window chrome theme: `'light'` or `'dark'`.
- **`background`**: supports hex, rgb, hsl or named colors, a single `linear-gradient`, or image URLs.

Use it when the screenshot itself is not enough and you want a presentation-ready asset for docs, social cards, announcements, or landing pages.

Some background examples:

```json
{ "background": "#F76698" }
{ "background": "rgba(0, 0, 0, 0.8)" }
{ "background": "linear-gradient(0deg, #330867 0%, #30CFD0 100%)" }
{ "background": "https://images.unsplash.com/photo-1579546929518-9e396f3cc809?w=1920&h=1080&fit=crop" }
```

## Code syntax theme

When the target URL returns JSON, HTML, or plain text, the `screenshot.codeScheme` parameter applies syntax highlighting before the screenshot is taken:

<MultiCodeEditorInteractive height={220} mqlCode={{
  url: 'https://api.microlink.io?url=https://github.com/microlinkhq/browserless',
  screenshot: { codeScheme: 'darcula' },
  meta: false
}} />

<Figcaption>Any <Link href='https://github.com/PrismJS/prism-themes' children='prism-themes' /> identifier or a remote CSS URL works.</Figcaption>

You can further customize the appearance by combining it with [styles](/docs/api/parameters/styles) to inject additional CSS. See the <Link href='/docs/api/parameters/screenshot/codeScheme' children='codeScheme reference' /> for all available themes.

## Next step

Learn how to control the browser environment (viewport, device emulation, and color scheme) in [browser settings](/docs/guides/screenshot/browser-settings).
