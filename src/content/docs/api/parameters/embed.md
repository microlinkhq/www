---
title: 'embed'
description: 'Return a specific data field directly as the response body with appropriate content-type headers. Embed screenshots, PDFs, or extracted data directly in HTML, CSS, or Markdown.'
---

import { MultiCodeEditorInteractive } from 'components/markdown/MultiCodeEditorInteractive'
import { Figcaption } from 'components/markdown/Figcaption'
import { Type } from 'components/markdown/Type'

Type: <Type children='<string>'/>

It returns the specified data field as response over the target [url](/docs/api/parameters/url), mimicking the same headers and body of the original resource.

<MultiCodeEditorInteractive 
  mqlCode={{
    url: 'https://news.ycombinator.com/item?id=13713480',
    screenshot: true, 
    embed: 'screenshot.url'
  }}
/>

<Figcaption children='You can use dot notation to reference a nested data field of the response payload.' />

## Why use embed

The embed parameter transforms Microlink API from a JSON endpoint into a direct asset server. Instead of receiving JSON and parsing it with JavaScript, you get the actual resource (image, PDF, etc.) that can be used directly in:

- HTML `<img>` tags
- CSS `background-image` properties
- Markdown image syntax
- Open Graph meta tags

## HTML integration

Embed screenshots directly in your HTML markup:

```html
<img 
  src="https://api.microlink.io/?url=https%3A%2F%2Fnews.ycombinator.com%2Fitem%3Fid%3D13713480&meta=false&screenshot=&embed=screenshot.url" 
  alt="Hacker News"
>
```

And it will be rendered as an external image:

![](/images/embed.jpeg)

## CSS integration

Use embedded URLs directly in stylesheets:

```css
.hero-background {
  background-image: url("https://api.microlink.io/?url=https%3A%2F%2Fwww.apple.com%2Fiphone%2F&meta=false&screenshot=&embed=screenshot.url");
  background-size: cover;
}
```

![Website Preview](/images/image-53061dea.png)

## Markdown integration

Embed in any Markdown document:

```md
![Website Preview](https://api.microlink.io/?url=https%3A%2F%2Fwww.apple.com%2Fiphone%2F&meta=false&screenshot=&embed=screenshot.url)
```

![Website Preview](/images/image-53061dea.png)

## Common embed fields

| Field            | Description                | Use case                 |
|------------------|----------------------------|--------------------------|
| `screenshot.url` | Screenshot image URL       | Social cards, previews   |
| `pdf.url`        | Generated PDF URL          | Document downloads       |
| `image.url`      | Primary image URL          | Link previews            |
| `logo.url`       | Website logo URL           | Brand displays           |
| `video.url`      | Video source URL           | Media embeds             |


## Combining with other parameters

Embed works well with other parameters for customized output:

<MultiCodeEditorInteractive 
  mqlCode={{
    url: 'https://microlink.io',
    screenshot: true,
    device: 'iPhone X',
    embed: 'screenshot.url'
  }}
/>

<Figcaption children="Generate and embed a mobile screenshot directly." />

## Open Graph images

A common use case is generating dynamic Open Graph images:

```html
<meta property="og:image" content="https://api.microlink.io/?url=https://your-site.com/blog/post&screenshot=true&meta=false&embed=screenshot.url">
```

## Security considerations

Every `embed` and `stream` response is served with a `Content-Security-Policy` that has `sandbox` and `script-src 'none'`, plus `X-Content-Type-Options: nosniff`, so hostile SVG or HTML cannot run a script under the API host.

The exception is a video or audio embed (`embed=video.url`, `embed=audio.url`, `embed=screenshot.animated.url`, or a [data rule](/docs/api/parameters/data) of `type: 'video'` or `'audio'`). It gets `media-src 'self'`, and `sandbox allow-same-origin` in place of the plain `sandbox`, because a browser that opens a media URL in a tab fetches the same URL again from inside the page, and the plain `sandbox` blocks that request so the file never plays. `script-src 'none'` stays and `allow-scripts` is never granted, so no script runs. Every other `embed`, and every `stream`, keeps the plain `sandbox`.

The `iframe.html` embed and the Lighthouse HTML report can also load stylesheets, fonts and `data:` images, but they run no script and load no frame, so a video player does not show. To show a provider's embed, read the `iframe` field from the JSON response and [show it in its own frame](/docs/guides/embed/iframe#show-the-embed-in-its-own-frame). A Lighthouse HTML report (`embed=insights.lighthouse` with [insights.lighthouse.output](/docs/api/parameters/insights/lighthouse) set to `html`) is sent as a download named `lighthouse.html`, so its URL saves a file instead of showing the report in the tab. Open the saved file to see the report.

Logo metadata candidates that look like executable markup are skipped so a later rule can win (`logo` fallthrough), rather than accepting a hostile favicon or SVG URL into the JSON payload.

To authenticate requests securely when using embed in client-side code, use [proxy](https://github.com/microlinkhq/proxy) and [edge-proxy](https://github.com/microlinkhq/edge-proxy) to protect your API credentials.

Read more about that at the [authentication](/docs/api/basics/authentication) section.
