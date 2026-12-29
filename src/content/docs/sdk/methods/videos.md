---
title: 'videos'
description: 'Get every video source on a page as an array of absolute URLs with the Microlink SDK.'
---

import { SdkExample } from 'components/markdown/SdkExample'

Sweeps `video` elements and their `source` children, returning each `src` as an absolute, deduped URL:

<SdkExample mqlCode={{
  url: 'https://www.w3schools.com/html/html5_video.asp',
  meta: false,
  data: {
    videos: {
      selectorAll: ['video[src]', 'video source[src]'],
      attr: 'src',
      type: 'url'
    }
  }
}}>

```js
const videos = await microlink.videos('https://www.w3schools.com/html/html5_video.asp')
```

</SdkExample>

## Options

Override the default rule of `selectorAll: ['video[src]', 'video source[src]']`, `attr: 'src'`, and `type: 'url'` with [selectorAll](/docs/sdk/methods/extract/selectorAll), [selector](/docs/sdk/methods/extract/selector), [attr](/docs/sdk/methods/extract/attr), or [type](/docs/sdk/methods/extract/type).

## Examples

Only the MP4 sources:

<SdkExample mqlCode={{
  url: 'https://www.w3.org/2010/05/video/mediaevents.html',
  meta: false,
  data: {
    videos: {
      selectorAll: 'video source[type="video/mp4"]',
      attr: 'src',
      type: 'url'
    }
  }
}}>

```js
const videos = await microlink.videos('https://www.w3.org/2010/05/video/mediaevents.html', {
  selectorAll: 'video source[type="video/mp4"]'
})
```

</SdkExample>

Poster images instead of the sources:

<SdkExample mqlCode={{
  url: 'https://www.w3.org/2010/05/video/mediaevents.html',
  meta: false,
  data: {
    videos: {
      selectorAll: 'video[poster]',
      attr: 'poster',
      type: 'url'
    }
  }
}}>

```js
const posters = await microlink.videos('https://www.w3.org/2010/05/video/mediaevents.html', {
  selectorAll: 'video[poster]',
  attr: 'poster'
})
```

</SdkExample>

This sweeps the markup; a YouTube or Vimeo page has no `video` element with a direct source. For the primary video of such a page, resolved through the provider, use [video](/docs/sdk/methods/video).
