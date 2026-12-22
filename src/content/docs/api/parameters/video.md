---
title: 'video'
description: 'Detect and extract direct video source URLs from any website in a browser-friendly format.'
---

import { MultiCodeEditorInteractive } from 'components/markdown/MultiCodeEditorInteractive'
import { Figcaption } from 'components/markdown/Figcaption'
import { Type } from 'components/markdown/Type'

Type: <Type children='<boolean>'/><br/>
Default: <Type children='false'/>

Enables video source detection over the target [url](/docs/api/parameters/url).

A video that is only reachable through a residential proxy, such as a YouTube or Instagram video that blocks datacenter traffic, needs an [API key](/docs/api/basics/authentication), the free one included. Without one, the free endpoint answers [EPROXYNEEDED](/docs/api/basics/error-codes#eproxyneeded).

<MultiCodeEditorInteractive mqlCode={{ apiKey: 'YOUR_API_TOKEN', url: 'https://www.youtube.com/watch?v=9P6rdqiybaw', video: true }} />

<Figcaption children="Some websites can be different output based on User Agent." />

The video source URL detected will be in a browser-friendly format to be possible embedded it.

The video detection introduce some human readable fields as part of the payload:

```json
{
  "status": "success",
  "data": {
    "title": "Wormholes Explained – Breaking Spacetime",
    "description": "Are wormholes real or are they just magic…",
    "lang": "en",
    "author": "Kurzgesagt – In a Nutshell",
    "publisher": "YouTube",
    "image": {
      "url": "https://img.youtube.com/vi/9P6rdqiybaw/maxresdefault.jpg",
      "type": "jpg",
      "size": 120116,
      "height": 720,
      "width": 1280,
      "size_pretty": "120 kB"
    },
    "date": "2022-01-20T22:57:11.000Z",
    "url": "https://www.youtube.com/watch?v=9P6rdqiybaw",
    "logo": {
      "url": "https://www.youtube.com/s/desktop/3f35b67c/img/favicon_144x144.png",
      "type": "png",
      "size": 2783,
      "height": 144,
      "width": 144,
      "size_pretty": "2.78 kB"
    },
    "video": {
      "url": "https://rr3---sn-ab5l6n6e.googlevideo.com/videoplayback?expire=1642741040&ei=0OjpYfCJ…",
      "type": "mp4",
      "duration": 552.007,
      "size": 98183318,
      "height": 720,
      "width": 1280,
      "duration_pretty": "9m",
      "size_pretty": "98.2 MB"
    }
  }
}
```

## Playing the video on your page

The `video.url` is the file as the source serves it, not a copy hosted by Microlink. Some sources sign that URL, so it stops working after a while: TikTok URLs expire about 48 hours after they are read, and Microlink caches the response for at most half of that, so a cached answer always leaves you time to use it.

TikTok video needs an [API key](/docs/api/basics/authentication), the free one included. Without one, the free endpoint answers [EPROXYNEEDED](/docs/api/basics/error-codes#eproxyneeded). Sign in to run the example below on this page, or copy it and send your own key.

<MultiCodeEditorInteractive
  mqlCode={{
    url: 'https://www.tiktok.com/@scout2015/video/6718335390845095173',
    video: true,
    apiKey: 'YOUR_API_TOKEN'
  }}
/>

The same sources usually refuse requests that carry another site's `Referer`, the hot-linking protection that also applies to images. A TikTok URL plays when it is opened directly or downloaded from a server, and answers `403` inside a `<video>` on your page. A `<video>` element ignores the `referrerpolicy` attribute, so set the policy for the whole page:

```html
<meta name="referrer" content="no-referrer">
<video id="player" controls></video>
<script type="module">
  const { data } = await fetch('/tiktok-video').then(res => res.json())
  document.getElementById('player').src = data.video.url
</script>
```

<Figcaption children="Without the page referrer policy, TikTok answers 403 to the browser. The /tiktok-video route is yours: it calls pro.microlink.io with the API key and returns the response, so the key never reaches the browser." />

The policy applies to every request the page makes, images and scripts included. If other requests on the page need their `Referer`, play the video from a page of its own.

To keep the file, download it as soon as you get the response instead of storing the URL.
