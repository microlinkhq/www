---
title: 'How we improved animated screenshots'
subtitle: 'From 16 to 150 distinct frames in a three.js clip'
description: 'A 5s animated screenshot of a three.js scene went from 16 distinct frames to 150 of 150, on servers with no GPU. The page now waits for each frame, so smoother clips take longer.'
authors:
  - kiko
date: '2026-11-30'
---

import { MultiCodeEditorInteractive } from 'components/markdown/MultiCodeEditorInteractive'
import { Figcaption } from 'components/markdown/Figcaption'
import { Video } from 'components/markdown/Video'

In our tests, a 5s [animated screenshot](/docs/api/parameters/screenshot/animated) of a three.js scene went from 16 distinct frames to 150 of 150. Our new recorder makes the page wait for each frame.

<Video
  src='/images/animated-screenshot-threejs.mp4'
  aria-label='Two recordings of the same three.js walking model. The one before the change starts while the page loads, then stutters. The one after it moves smoothly.'
  style={{ aspectRatio: '1600 / 550' }}
/>

<Figcaption>Left: the previous recorder, in real time, including page load. Right: the new one, frame by frame after the page loads. The page's FPS meter on the right follows our clock, so it is not a rendering speed. The clips are not in sync, and the right one holds its last frame for 0.2s.</Figcaption>

**TL;DR**

- A 5s three.js clip went from 16 distinct frames to **150 of 150**, at 30 frames per second.
- We control the page's main clock and capture each frame before moving it to the next one.
- A clip starts after the page loads and is no longer completely white, or when that wait reaches its limit.
- Requests for the two WebGL scenes we tested took **1.8× to 2.3×** as long.
- Very heavy pages can fail. Of two heavier homepages, one failed in all three runs. The other failed once, and its two successful requests took **5.5× to 5.8×** the previous median.

An animated screenshot turns any URL into a short video. Our servers have no GPU, so a heavy WebGL page can draw slower than it plays. Recorded in real time, the clip stutters.

## A real-time recorder misses what the page cannot draw in time

A recorder can only save the frames Chrome draws.

Our previous recorder used Chrome's [Page.startScreencast](https://chromedevtools.github.io/devtools-protocol/tot/Page/#method-startScreencast). Chrome sends frames as it draws them, and the page's clock keeps running in between.

It also opened the page twice at the same time: once for the video and once, in another browser, for a still image. Without a GPU, WebGL is drawn on the CPU, so both browsers competed for it. [Moving to Mesa llvmpipe](/blog/webgl-without-a-gpu) made drawing much faster, but not fast enough for this scene.

Most frames in the previous three.js clip showed no visible change. The model jumped from pose to pose, because its animation kept moving while Chrome was drawing.

## The page's clock moves one frame at a time

We stopped recording in real time.

The page now runs on a virtual clock that only the recorder moves during the recording. [timeweb](https://github.com/tungs/timeweb), an open source library by tungs, replaces the main ways a page tells the time: `Date`, `performance.now()`, `requestAnimationFrame()`, timers, CSS and SVG animations, and videos. We patch timeweb as it loads for cases it does not handle, such as scroll-driven animations. Workers and network activity are among the sources that still run in real time.

The frame number and `fps` give each frame's time, in milliseconds from the start of the clip:

```js
const frameTime = (frame, fps) => (frame * 1000) / fps
```

For each frame, the recorder takes these steps:

1. Move the clock to the frame's time, 33.3ms after the previous one at 30 frames per second.
2. Let the page update for that time.
3. Capture the page as a JPEG and send it to ffmpeg, which encodes the H.264 video.

A slow frame does not make the page's clock jump ahead. At 30 frames per second, the clock still moves 33.3ms for the next frame, as long as each frame finishes within 5s.

The three.js scene has its own FPS meter, which settles at `4 FPS (4-4)` in the previous clip and `30 FPS (29-30)` in the new one. The server did not get faster: the new reading follows the virtual clock.

The code is open source, in the [capture package of browserless](https://github.com/microlinkhq/browserless/tree/master/packages/capture).

Together, the virtual clock, a single browser, and waiting for the page to load took the three.js clip from 16 distinct frames to 150. We did not measure each change alone.

## Clips start after the page loads

The first frame of a video is often its thumbnail.

The previous recorder started when navigation began, so a clip could open on a blank page. The new one loads the page first. Then it takes low-quality screenshots until the page is no longer completely white, waiting 100ms between checks. The recording starts there, or when the wait reaches its limit.

A clip can still start on a white page, a black page, or a loading screen.

The poster image is the first frame of the same video, so the two always match.

In the videos on this page, the eye in [The Eye of Sauron](https://sauron-webgl.vercel.app/) appears in the first frame instead of after 0.57s, and the three.js scene instead of after 1.57s.

## Two WebGL scenes, three runs per recorder

We tested four pages with both recorders, on the same server.

This section covers the two WebGL scenes. The results for the two homepages come later.

Each recorder captured each page three times, one request at a time, at the default 5s and 30 frames per second. We used test deployments of both versions, not production traffic. The table shows the median of the three runs for each scene, and each video uses a run with the median number of distinct frames:

| Scene | Distinct frames before | Distinct frames after | Request before | Request after |
| --- | --- | --- | --- | --- |
| three.js | 16 of 156 | **150 of 150** | 7.5s | 17.1s |
| Sauron | 102 of 150 | **150 of 150** | 6.6s | 12.2s |

Three details help when reading these numbers:

- **Distinct frames are not a frame rate.** They are the frames that ffmpeg's [mpdecimate filter](https://ffmpeg.org/ffmpeg-filters.html#mpdecimate) keeps, because they changed enough from the last one it kept. The count ignores very small changes and includes frames from page load.
- **Request times cover the whole request.** The previous requests also captured a separate still image at the same time, while the new ones take it from the video. The results compare the complete old and new systems.
- **The previous three.js clip has 156 frames** because it lasted 5.2s instead of 5s. In the comparison video, the new clip holds its last frame until the other one ends.

The difference is harder to see in the Sauron videos, because the previous recorder already got 102 distinct frames out of 150:

<Video
  src='/images/animated-screenshot-sauron.mp4'
  aria-label='Two recordings of a burning eye drawn with WebGL. The one before the change starts on a white page and stutters slightly. The one after it starts on the eye and plays smoothly.'
  style={{ aspectRatio: '1600 / 550' }}
/>

<Figcaption>Left: the previous recorder, in real time, including page load. Right: the new one, frame by frame after the page loads. The smooth playback is not a rendering speed. The clips are not in sync.</Figcaption>

## Smoother clips take longer

Every frame has to be drawn before the clip can end.

A real-time recorder spends about 5s recording a 5s clip, however slow the page is. The new one spends as long as its frames take to draw, so a heavier page takes longer. In our tests, the three.js request took 2.3× as long and the Sauron request 1.8×.

Asking for fewer frames can help when the total capture time is the problem. A 5s clip at 30 frames per second has 150. A 3s clip at 15 frames per second has 45, which is 70% fewer frames to draw.

## Requests can fail, and clips can freeze

Very heavy pages can fail.

Nothing shortens a clip to fit the request's time limit. We ran the same test on two heavier homepages. The previous recorder returned a clip every time, with 1 to 23 distinct frames. The new one did not:

- **One homepage failed in all three runs.** One failure was a timeout. We have not confirmed what caused the other two errors.
- **The other homepage failed once,** also for an unconfirmed reason. Its two successful requests took 37.7s and 40.0s, which is 5.5× to 5.8× the previous median of 6.9s. Their clips had 93 and 78 distinct frames.

There are two other limits:

- **A clip can freeze.** If a frame after the first takes longer than 5s, the last good image fills the rest of the clip, and the request can still succeed.
- **Some videos stay still.** The recorder moves a playing video to the right time for each frame. For an ordinary video file, this usually needs a server that supports range requests. Without them, the video can stay still.

## Try it on your own page

You don't need to turn anything on. New animated screenshots on our main API use this recorder:

<MultiCodeEditorInteractive
  mqlCode={{
    url: 'https://threejs.org/examples/webgl_animation_skinning_blending',
    screenshot: { animated: true }
  }}
/>

Or run it from your terminal:

```bash
npx microlink.io screenshot https://sauron-webgl.vercel.app --animated
```

Set the length and frame rate with the [animated screenshot options](/docs/api/parameters/screenshot/animated).
