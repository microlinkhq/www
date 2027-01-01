---
title: 'brand › logo'
description: 'Get the logo of any web page as a square icon, a wide wordmark and a dark variant, each with its URL, format and size in pixels.'
---

import { MultiCodeEditorInteractive } from 'components/markdown/MultiCodeEditorInteractive'
import { Type } from 'components/markdown/Type'

Type: <Type children='<boolean>'/><br/>
Default: <Type children='true'/>

It sets whether the [brand](/docs/api/parameters/brand) over the target [url](/docs/api/parameters/url) includes the logo of the page.

<MultiCodeEditorInteractive mqlCode={{ url: 'https://stripe.com', brand: { logo: true, colors: false, typography: false, layout: false, components: false } }} />

It is on whenever brand is. Set it to `false` to skip the logo and save the work of extracting it. The example turns the other groups off to return only the logo.

```json
{
  "data": {
    "brand": {
      "logo": {
        "icon": {
          "url": "https://images.stripeassets.com/fzn2n1nzq965/4vVgZi0ZMoEzOhkcv7EVwK/8cce6fdcf2733b2ec8e99548908847ed/favicon.png?w=180&h=180",
          "type": "png",
          "width": 180,
          "height": 180
        },
        "wordmark": {
          "url": "data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSI...",
          "type": "svg",
          "width": 60,
          "height": 25
        },
        "dark": null
      }
    }
  },
  "status": "success"
}
```

There are three variants:

- `icon`: a square mark. It is the logo of the page when that logo is square, and otherwise its favicon or apple-touch-icon.
- `wordmark`: a wide logo, at least 1.5 times as wide as it is tall. A raster image also has to be at least 64 pixels wide.
- `dark`: the logo for the dark scheme, taken from the dark-scheme `<source>` of a `<picture>` logo.

Each variant has:

- `url`: where the image is.
- `type`: the image format, such as `png` or `svg`.
- `width` and `height`: the size in pixels.

A variant the page does not have is `null`.

The wordmark is the first of these that gives a wide image:

1. The logo the page declares, a logo `<img>` in the header, or the inline `<svg>` of the header link to the home page. A declared logo that shows only a symbol comes after the header's.
2. A `data:` SVG `<img>` inside that link.
3. A CSS `background-image` of that link or an element inside it, set inline or by one of the page's stylesheets.
4. The logo as a browser draws it. A request that reads only the logo opens the page for this step, unless [prerender](/docs/api/parameters/prerender) is `false`.
5. A screenshot of that logo and the text beside it.

The `url` is one of three kinds:

- An `http` or `https` URL of the image.
- A `data:image/svg+xml;base64,...` URL. The SVG is rebuilt from its shapes, gradients, text, clip paths and masks, so an `xlink:href` attribute appears as `href` and every `id` is renamed. An inline or `data:` SVG with a `<style>`, a script, a link, an animation, an external reference, a stroke or a filter is never returned as a `data:` SVG. An SVG file behind an `http` or `https` URL is returned as that URL, with its content unchanged.
- A `data:image/png;base64,...` URL, the screenshot of step 5.

The `wordmark` is `null` when none of the steps gives a wide image. That includes a request for only the logo where steps 4 and 5 cannot run, because `prerender` is `false` or the page cannot be read in time.

Combine it with [embed](/docs/api/parameters/embed) to get the logo image as the response body:

<MultiCodeEditorInteractive mqlCode={{ url: 'https://stripe.com', brand: { logo: true, colors: false, typography: false, layout: false, components: false }, embed: 'brand.logo.icon.url' }} />
