---
title: 'screenshot › animated'
description: 'Record a website as a short video instead of a static image. Capture animations, transitions and live content as an H.264 MP4 with a single API call.'
---

import { MultiCodeEditorInteractive } from 'components/markdown/MultiCodeEditorInteractive'
import { Video } from 'components/markdown/Video'
import { Type, TypeContainer } from 'components/markdown/Type'
import { FREE_PLAN_REQUEST_TIMEOUT_SECONDS } from 'helpers/plan-timeouts'

Type: <TypeContainer><Type children='<boolean>'/> | <Type children='<object>'/></TypeContainer><br/>
Default: <Type children='false'/>

It records a short video of the target [url](/docs/api/parameters/url) instead of a static [screenshot](/docs/api/parameters/screenshot), capturing animations, transitions and any live content as it plays.

<Video src="/images/screenshot-animated.mp4" />

<MultiCodeEditorInteractive mqlCode={{ url: 'https://threejs.org/examples/webgl_animation_skinning_blending', screenshot: { animated: true } }} />

When it's enabled, the `screenshot` data field includes an `animated` object pointing to the generated video:

```json
{
  "data": {
    "screenshot": {
      "size_pretty": "303 kB",
      "size": 303416,
      "type": "png",
      "url": "https://iad.microlink.io/YYKpmjARCBDWy1aXEUMIUUl-1ROFyVslcydMnTb4vbD7-5xrBOJYFYhgA5yecZ8k4KrBifh5oya4SrAiw3n1PQ-poster.png",
      "width": 1280,
      "height": 800,
      "animated": {
        "duration": 5000,
        "duration_pretty": "5s",
        "fps": 30,
        "size_pretty": "627 kB",
        "size": 626756,
        "type": "mp4",
        "codec": "avc1.640020",
        "url": "https://iad.microlink.io/YYKpmjARCBDWy1aXEUMIUUl-1ROFyVslcydMnTb4vbD7-5xrBOJYFYhgA5yecZ8k4KrBifh5oya4SrAiw3n1PQ.mp4",
        "width": 1280,
        "height": 800
      }
    }
  },
  "status": "success"
}
```

## Options

Pass an object to tune the recording:

| Field      | Type       | Default | Description                                                           |
| ---------- | ---------- | ------- | -------------------------------------------------------------------- |
| `duration` | `<number>` | `5000`  | Recording length in milliseconds (also accepts `'5s'`). Max `10000`. |
| `fps`      | `<number>` | `30`    | Frames per second. Max `60`. `15` on the free plan, unless detached. |

<MultiCodeEditorInteractive mqlCode={{ url: 'https://threejs.org/examples/webgl_animation_skinning_blending', screenshot: { animated: { duration: '8s', fps: 30 } } }} />

The recording starts after the page loads and is no longer completely white, or when that wait reaches its limit. The screenshot image is the video's first frame.

On the free plan, a video records at 15 frames per second unless you set `fps` or [detach](/docs/api/parameters/detach) the request, so it fits the time limit: each frame costs the same at any frame rate, and half the frames take half the time. A video that does not finish within {FREE_PLAN_REQUEST_TIMEOUT_SECONDS} seconds returns [EANIMATEDSCREENSHOT](/docs/api/basics/error-codes#eanimatedscreenshot). A shorter `duration` or a lower `fps` takes less time.

The video is always an H.264 MP4, so it plays in every browser and device; `codec` names the exact H.264 profile and level it was encoded with.

Like a regular screenshot, it can be combined with [embed](/docs/api/parameters/embed) to serve the video directly from the API (the response body is the `video/mp4` itself), so you can drop the request URL straight into a `<video>` tag:

```html
<video
  autoplay
  loop
  muted
  playsinline
  src="https://api.microlink.io/?url=https://threejs.org/examples/webgl_animation_skinning_blending&meta=false&screenshot.animated=true&embed=screenshot.animated.url"
></video>
```
