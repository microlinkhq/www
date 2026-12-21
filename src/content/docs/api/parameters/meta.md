---
title: 'meta'
description: 'Extract normalized metadata from any URL, including titles, descriptions, images, and logos.'
---

import { MultiCodeEditorInteractive } from 'components/markdown/MultiCodeEditorInteractive'
import { Type, TypeContainer } from 'components/markdown/Type'

Type: <TypeContainer><Type children='<boolean>'/> | <Type children='<object>'/></TypeContainer><br/>
Default: <Type children='true'/>, or <Type children='false'/> when [function](/docs/api/parameters/function) is the only thing requested

It enables normalized metadata detection over the target [url](/docs/api/parameters/url).

<MultiCodeEditorInteractive mqlCode={{ url: 'https://www.youtube.com/watch?v=9P6rdqiybaw', meta: true }} />

Normalized data fields are enabled by default, so explicit setting to `true` is unnecessary.

```json
  "status": "success",
  "data": {
    "title": "Wormholes Explained – Breaking Spacetime",
    "description": "Are wormholes real or are they just magic disguised as physics and maths? And if they are real how do they work and where can we find them?Sources and furthe...",
    "lang": "en",
    "author": null,
    "publisher": "YouTube",
    "image": {
      "url": "https://img.youtube.com/vi/9P6rdqiybaw/maxresdefault.jpg",
      "type": "jpg",
      "size": 120116,
      "height": 720,
      "width": 1280,
      "size_pretty": "120 kB"
    },
    "date": "2021-12-17T23:29:01.000Z",
    "url": "https://www.youtube.com/watch?v=9P6rdqiybaw",
    "logo": {
      "url": "https://www.youtube.com/s/desktop/21ad9f7d/img/favicon_144x144.png",
      "type": "png",
      "size": 1664,
      "height": 145,
      "width": 145,
      "size_pretty": "1.66 kB"
    }
  }
}
```

## Functions

When [function](/docs/api/parameters/function) is the only thing you ask for, the function is the
answer to the request, so metadata is off by default and nothing is fetched on your behalf.

<MultiCodeEditorInteractive mqlCode={{ apiKey: 'YOUR_API_TOKEN', url: 'https://example.com', function: '() => 420' }} />

Ask for it explicitly to get both:

<MultiCodeEditorInteractive mqlCode={{ apiKey: 'YOUR_API_TOKEN', url: 'https://example.com', function: '() => 420', meta: true }} />

Or read it inside the function, which costs one page load rather than two:

<MultiCodeEditorInteractive mqlCode={{ apiKey: 'YOUR_API_TOKEN', url: 'https://example.com', function: 'async ({ page }) => (await page.metadata()).title' }} />

Asking for anything else at the same time ([screenshot](/docs/api/parameters/screenshot),
[pdf](/docs/api/parameters/pdf), [insights](/docs/api/parameters/insights),
[iframe](/docs/api/parameters/iframe), [video](/docs/api/parameters/video),
[audio](/docs/api/parameters/audio), [palette](/docs/api/parameters/palette), or a
[data](/docs/api/parameters/data) rule) keeps metadata on.

## Configurable detection

You can configure which specific metadata fields to detect by passing an object with field-specific settings:

### Include specific fields

Detect only specific fields by setting them to `true`:

<MultiCodeEditorInteractive mqlCode={{ url: 'https://www.youtube.com/watch?v=9P6rdqiybaw', meta: { author: true, title: true } }} />

This will only extract `author` and `title` metadata, ignoring other fields like `description`, `image`, etc.

### Exclude specific fields

Detect all fields except those explicitly set to `false`:

<MultiCodeEditorInteractive mqlCode={{ url: 'https://www.youtube.com/watch?v=9P6rdqiybaw', meta: { image: false, logo: false } }} />

This will extract all metadata fields except `image` and `logo`, which can help reduce response size and improve performance when you don't need heavy assets.

If you don't need any of this, you can explicitly disable the default behavior 

<MultiCodeEditorInteractive mqlCode={{ url: 'https://www.youtube.com/watch?v=9P6rdqiybaw', meta: false }} />

Doing that you can speed up response timing for those cases you are not interested in consuming the metadata, like [screenshot](/docs/api/parameters/screenshot) or [pdf](/docs/api/parameters/pdf).

The `x-fetch-mode` response header reports whether the page HTML was fetched, which is separate from the browser that takes a screenshot or prints a PDF. When nothing in the request needs that HTML, its value should be <Type children="'skipped'"/>.

```headers{4}
cache-control: public, immutable, max-age=86399
x-cache-status: MISS
x-cache-ttl: 86400000
x-fetch-mode: skipped
x-pricing-plan: free
x-rate-limit-limit: 5
x-rate-limit-remaining: 4
x-rate-limit-reset: 1751787476
x-request-id: iad:ba5a0c60-db4e-48c8-be6d-05ebaca22c61
x-response-time: 5.1s
```

Disabling metadata never turns off the media you ask for. [video](/docs/api/parameters/video), [audio](/docs/api/parameters/audio) and [iframe](/docs/api/parameters/iframe) return the same value as with metadata on. No metadata field comes with it: the response holds `url`, the media field and anything else you asked for, such as a [screenshot](/docs/api/parameters/screenshot):

<MultiCodeEditorInteractive mqlCode={{ url: 'https://open.spotify.com/track/3BovdzfaX4jb5KFQwoPfAw', audio: true, meta: false }} />

When the media lives in the page (an `og:video` tag, an oEmbed link), the page is still fetched to find it, and `x-fetch-mode` reports how it was fetched (<Type children="'fetch'"/> for the Spotify example, or <Type children="'prerender'"/> when the page is rendered in a browser). When the URL alone answers, as for a YouTube video or an embed from a known provider such as YouTube or Facebook, it is <Type children="'skipped'"/>.
