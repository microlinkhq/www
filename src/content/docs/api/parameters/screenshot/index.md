---
title: 'screenshot'
description: 'Generate high-fidelity screenshots of any website with a single API call. Automatically handle headless browser infrastructure to extract visual data.'
---

import { MultiCodeEditorInteractive } from 'components/markdown/MultiCodeEditorInteractive'
import { Type, TypeContainer } from 'components/markdown/Type'

Type: <TypeContainer><Type children='<boolean>'/> | <Type children='<object>'/></TypeContainer><br/>
Default: <Type children='false'/>

It generates a screenshot over the target [url](/docs/api/parameters/url).

![](/images/netflix.png)

<MultiCodeEditorInteractive mqlCode={{ url: 'https://www.netflix.com/title/80057281', screenshot: true }} />

When it's enabled, a new `screenshot` data field will be part of the response payload.

```json
{
  "data": {
    "screenshot": {
      "url": "https://iad.microlink.io/...",
      "width": 2560,
      "height": 1600,
      "type": "png",
      "size": 284037,
      "size_pretty": "284 kB"
    }
  },
  "status": "success"
}
```

You can configure different specific options, such as [element](/docs/api/parameters/screenshot/element), [clip](/docs/api/parameters/screenshot/clip), [quality](/docs/api/parameters/screenshot/quality), or [overlay](/docs/api/parameters/screenshot/overlay), or record a short video instead of a static image with [animated](/docs/api/parameters/screenshot/animated):

<MultiCodeEditorInteractive mqlCode={{ url: 'https://www.netflix.com/title/80057281', screenshot: { element: '#section-hero' } }} />

Also, combine it with [embed](/docs/api/parameters/embed) for inserting it as HTML markup and refresh it asynchronously in the background (known as _stale_).

```html
<!-- Meta & SEO Tags  -->
<meta
  property="og:image"
  content="https://api.microlink.io?url=https://www.netflix.com/title/80057281&screenshot=true&meta=false&embed=screenshot.url"
/>
<!-- regular HTML Tags  -->
<img
  src="https://api.microlink.io?url=https://www.netflix.com/title/80057281&screenshot=true&meta=false&embed=screenshot.url"
/>
```

or inside CSS stylesheets:

```css
.screenshot {
  background-image: url(https://api.microlink.io?url=https://www.netflix.com/title/80057281&screenshot=true&meta=false&embed=screenshot.url);
}
```

even in Markdown:

```md
![Screenshot](https://api.microlink.io?url=https://www.netflix.com/title/80057281&screenshot=true&meta=false&embed=screenshot.url)
```

## Blocked sites

With an [API key](/docs/api/basics/authentication), the free one included, Microlink reads a page behind a bot wall through its proxies and takes the screenshot from that page. There is nothing to set. The images, styles and scripts of the page still load directly, and content that loads late can be missing.

Without an API key, or when the proxies cannot read the page either, the request returns [EPROXYNEEDED](/docs/api/basics/error-codes#eproxyneeded).

To route the whole capture through a proxy, set [proxy.location](/docs/api/parameters/proxy/location) or [proxy.url](/docs/api/parameters/proxy/url).
