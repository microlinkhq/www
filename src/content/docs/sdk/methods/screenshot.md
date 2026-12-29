---
title: 'screenshot'
description: 'Capture any URL as a hosted image with the Microlink SDK: full page, element, JPEG quality, transparent background, browser overlays, device emulation, and short video recordings.'
---

import { SdkExample } from 'components/markdown/SdkExample'

Any URL as a hosted image. The result is an asset object with `url`, `type`, `width`, `height`, `size`, and `size_pretty`:

<SdkExample mqlCode={{
  url: 'https://example.com',
  meta: false,
  screenshot: {
    fullPage: true
  }
}}>

```js
const { url } = await microlink.screenshot('https://example.com', {
  fullPage: true
})
```

</SdkExample>

The image is uploaded to the Microlink CDN and cached according to [ttl](/docs/api/parameters/ttl), so the same call returns the same `url` until the cache expires.

## Options

- [fullPage](/docs/api/parameters/screenshot/fullPage) `<boolean>`: captures the entire scrollable page instead of the visible viewport (default: `false`).
- [type](/docs/api/parameters/screenshot/type) `<string>`: the image format, `'png'`, `'jpeg'` or `'webp'` (default: `'png'`).
- [quality](/docs/api/parameters/screenshot/quality) `<number>`: the JPEG or WebP compression quality, from `0` to `100`; only applied when type is `'jpeg'` or `'webp'` (default: `80`).
- [element](/docs/api/parameters/screenshot/element) `<string>`: captures only the DOM element matching the CSS selector, waiting for it to be visible.
- [omitBackground](/docs/api/parameters/screenshot/omitBackground) `<boolean>`: omits the default white background, producing transparent captures (default: `false`).
- [overlay](/docs/api/parameters/screenshot/overlay) `<object>`: composes the capture over a `browser` frame (`'light'` or `'dark'`) and a `background` color, gradient, or image URL.
- [codeScheme](/docs/api/parameters/screenshot/codeScheme) `<string>`: syntax-highlights JSON and text responses using a Prism theme or a remote CSS URL (default: `'atom-dark'`).
- [animated](/docs/api/parameters/screenshot/animated) `<boolean> | <object>`: records a short video of the page instead of a static image (default: `false`). As an object it takes `duration`, the recording length in milliseconds and also accepting `'5s'` form (default: `5000`, max `10000`), and `fps` (default: `30`, `15` on the free plan unless detached, max `60`). The video is always an H.264 MP4.
- `optimizeForSpeed` `<boolean>`: prioritizes capture speed over image size and fidelity (default: `false`).

Any [shared option](/docs/sdk/getting-started/options) composes naturally here: [device](/docs/api/parameters/device) emulation, [colorScheme](/docs/api/parameters/colorScheme), custom [styles](/docs/api/parameters/styles), or [waitForSelector](/docs/api/parameters/waitForSelector) timing all apply before the capture happens.

## Examples

Capture a single element with a transparent background:

<SdkExample mqlCode={{
  url: 'https://codepen.io/fossheim/full/oNjxrZa',
  meta: false,
  screenshot: {
    element: '#result-iframe-wrap',
    omitBackground: true
  }
}}>

```js
const { url } = await microlink.screenshot('https://codepen.io/fossheim/full/oNjxrZa', {
  element: '#result-iframe-wrap',
  omitBackground: true
})
```

</SdkExample>

Compose a compressed JPEG over a browser frame and a gradient:

<SdkExample mqlCode={{
  url: 'https://www.apple.com/music',
  meta: false,
  screenshot: {
    type: 'jpeg',
    quality: 60,
    overlay: {
      browser: 'dark',
      background: 'linear-gradient(225deg, #FF057C 0%, #8D0B93 50%, #321575 100%)'
    }
  }
}}>

```js
const { url } = await microlink.screenshot('https://www.apple.com/music', {
  type: 'jpeg',
  quality: 60,
  overlay: {
    browser: 'dark',
    background: 'linear-gradient(225deg, #FF057C 0%, #8D0B93 50%, #321575 100%)'
  }
})
```

</SdkExample>

Emulate a phone in dark mode, open an article from the home page, and wait for it to render:

<SdkExample mqlCode={{
  url: 'https://overreacted.io',
  device: 'iPhone 11',
  colorScheme: 'dark',
  click: 'a[href$="a-social-filesystem/"]',
  waitForSelector: 'article',
  meta: false,
  screenshot: true
}}>

```js
const { url, width, height } = await microlink.screenshot('https://overreacted.io', {
  device: 'iPhone 11',
  colorScheme: 'dark',
  click: 'a[href$="a-social-filesystem/"]',
  waitForSelector: 'article'
})
```

</SdkExample>

Record the page as a short video instead of a static image. Passing `animated: true` records with the defaults; passing an object tunes the result:

<SdkExample mqlCode={{
  url: 'https://threejs.org/examples/webgl_animation_skinning_blending',
  meta: false,
  screenshot: {
    animated: {
      duration: '3s',
      fps: 60
    }
  }
}}>

```js
const { animated } = await microlink.screenshot(
  'https://threejs.org/examples/webgl_animation_skinning_blending',
  { animated: { duration: '3s', fps: 60 } }
)

console.log(animated.url, animated.type)
```

</SdkExample>

The asset gains an `animated` object carrying the recording: its `url`, `duration`, `fps`, `type`, `codec`, and `size`.

## Serving the image

The hosted `url` can go straight into an `img` tag. For a URL you can embed without calling the SDK at request time (an `og:image`, a README badge, a CSS background), build the API URL with the [embed](/docs/api/parameters/embed) parameter instead; see [delivery and embedding](/docs/guides/screenshot/embedding) in the screenshot guide.

See the [screenshot guide](/docs/guides/screenshot) for customizing output, browser settings, page interaction, caching, and private pages.
