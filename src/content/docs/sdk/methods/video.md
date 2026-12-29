---
title: 'video'
description: 'Get the primary video of any URL as a direct, playable asset with the Microlink SDK, with duration, dimensions, size, and format.'
---

import { SdkExample } from 'components/markdown/SdkExample'

The primary video of the page as a direct, playable asset:

<SdkExample mqlCode={{
  url: 'https://www.ted.com/talks/sir_ken_robinson_do_schools_kill_creativity',
  meta: false,
  video: true
}}>

```js
const { url, type } = await microlink.video('https://www.ted.com/talks/sir_ken_robinson_do_schools_kill_creativity')
```

</SdkExample>

It resolves to an asset object with `url`, `type`, `duration`, `duration_pretty`, `width`, `height`, `size`, and `size_pretty`, or `null` when no video is detected. The URL is in a browser-friendly format, so it can be embedded directly:

<SdkExample mqlCode={{
  url: 'https://www.youtube.com/watch?v=9P6rdqiybaw',
  meta: false,
  video: true
}}>

```js
const microlink = createClient({ apiKey: process.env.MICROLINK_API_KEY })

const video = await microlink.video('https://www.youtube.com/watch?v=9P6rdqiybaw')

console.log(video.type) // 'mp4'
console.log(video.duration_pretty) // '8m'
console.log(video.width, video.height) // 640 360
```

</SdkExample>

It has no method-specific options; the [shared options](/docs/sdk/getting-started/options) apply. See the [video parameter](/docs/api/parameters/video) for the detection details.

A YouTube or Instagram video that blocks datacenter traffic needs an [API key](/docs/api/basics/authentication), the free one included. Without one, the call fails with [EPROXYNEEDED](/docs/api/basics/error-codes#eproxyneeded).

## Examples

Render the detected video with a poster image from the same page:

```js
const url = 'https://www.ted.com/talks/sir_ken_robinson_do_schools_kill_creativity'

const [video, { image }] = await Promise.all([
  microlink.video(url),
  microlink.metadata(url)
])

player.src = video.url
player.poster = image.url
```

Or get both in one request by asking [metadata](/docs/sdk/methods/metadata) for the video field:

<SdkExample mqlCode={{
  url: 'https://www.ted.com/talks/sir_ken_robinson_do_schools_kill_creativity',
  video: true
}}>

```js
const url = 'https://www.ted.com/talks/sir_ken_robinson_do_schools_kill_creativity'

const { image, video } = await microlink.metadata(url, { video: true })
```

</SdkExample>

For every `video` element on a page rather than the primary one, use [videos](/docs/sdk/methods/videos). To get the provider's own player instead of a raw file, use [embed](/docs/sdk/methods/embed).
