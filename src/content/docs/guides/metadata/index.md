---
title: 'Metadata'
description: 'Extract normalized metadata from any URL with Microlink API, choose the fields you need, and learn the right next step for dynamic pages, response shaping, and private targets.'
---

import { Figcaption } from 'components/markdown/Figcaption'
import { MultiCodeEditorInteractive } from 'components/markdown/MultiCodeEditorInteractive'
import { Link } from 'components/elements/Link'
import ProBadge from 'components/patterns/ProBadge/ProBadge'
import { FREE_PLAN_REQUESTS_PER_DAY } from 'helpers/free-tier'

Metadata extraction with Microlink API requires only one parameter: the target `url`.

Metadata detection is enabled by default, so the standard fields are returned even when you do not pass `meta` explicitly.

<MultiCodeEditorInteractive mqlCode={{ url: 'https://github.com/microlinkhq' }} />

<Figcaption>Run the request and look for normalized fields such as <code>title</code>, <code>description</code>, <code>image</code>, <code>logo</code>, and <code>url</code> inside <code>data</code>.</Figcaption>

That is the base flow: Microlink fetches the page, detects normalized metadata from the available markup, and returns a structured JSON payload you can reuse in previews, feeds, automation, or indexing workflows.

## SDK installation

To run the JavaScript examples with the SDK, install `microlink.io`:

```bash
npm install microlink.io --save
```

It works in Node.js, Edge runtimes, and the browser. See the <Link href='/docs/sdk/getting-started/overview' children='SDK overview' /> for the environment-specific setup.

If you are using another language, you do not need to install the SDK to follow this guide. You can use the terminal examples or call the API directly from any HTTP client.

## How metadata options work

Because metadata extraction is already enabled, `meta: true` is usually unnecessary. You only need to pass `meta` when you want to customize which fields are detected:

```js
{
  url: 'https://github.com/microlinkhq',
  meta: {
    title: true,
    description: true
  }
}
```

Use the `meta` object when you want a smaller, more intentional payload. In raw query strings, the same options are expressed with dot notation such as `meta.title=true`.

## The response

The standard metadata fields are returned directly inside the response payload:

```json
{
  "status": "success",
  "data": {
    "title": "microlink.io",
    "description": "Browser as API. microlink.io has 57 repositories available. Follow their code on GitHub.",
    "lang": "en",
    "author": null,
    "publisher": "GitHub",
    "image": {
      "url": "https://avatars.githubusercontent.com/u/29799436?s=280&v=4",
      "type": "png",
      "size": 4118,
      "height": 280,
      "width": 280,
      "size_pretty": "4.12 kB"
    },
    "url": "https://github.com/microlinkhq",
    "logo": {
      "url": "https://github.com/fluidicon.png",
      "type": "png",
      "size": 597,
      "height": 32,
      "width": 32,
      "size_pretty": "597 B"
    }
  }
}
```

Most workflows read these fields directly from `data`. Text fields such as `title` or `description` are strings, while media fields such as `image`, `logo`, and `video` return richer objects with dimensions, type, and file size.

## Choose a metadata workflow

| Need | Best option | Why |
|------|-------------|-----|
| You want the standard normalized fields | Default `meta` behavior | Fastest way to get titles, descriptions, images, logos, and more |
| You only need a small subset of fields | `meta` object | Reduces unnecessary detection work and keeps the payload focused |
| You want more than the standard fields | Combine `meta` with `data`, `iframe`, or `palette` | Keeps the normalized metadata while adding custom or enriched fields |

If you already know you only need a few fields, continue with [choosing fields](/docs/guides/metadata/choosing-fields).

## Start smaller when you know what you need

If you only care about a small subset of metadata, detect just those fields:

<MultiCodeEditorInteractive
  height={220}
  mqlCode={{
    url: 'https://github.com/microlinkhq',
    meta: {
      title: true,
      description: true
    }
  }}
/>

<Figcaption>Selective detection is the biggest speed and payload win for metadata-focused workflows.</Figcaption>

See the <Link href='/docs/api/parameters/meta' children='meta reference' /> and <Link href='/docs/api/getting-started/data-fields' children='data fields reference' /> for the full field set.

## Using the raw URL

You can call the API directly from your browser address bar or any HTTP client:

```bash
https://api.microlink.io?url=https://github.com/microlinkhq
```

That returns JSON. To return just one field directly, such as `title` or `image.url`, use `embed` in [delivery and response shaping](/docs/guides/metadata/delivery-and-response).

## Free tier and API key

Sign up for a free API key at [dashboard.microlink.io](https://dashboard.microlink.io/signup): **{FREE_PLAN_REQUESTS_PER_DAY} free requests per day** with proxy, headers and ttl, which is enough to test the full metadata workflow and most of the examples in this guide.

For production volume, pick a <ProBadge /> plan: it raises the quota on the same key. Every plan, the free key included, has features such as [configurable TTL](/docs/api/parameters/ttl), [stale-while-revalidate caching](/docs/api/parameters/staleTtl), [custom headers](/docs/api/parameters/headers), and [proxy](/docs/api/parameters/proxy).

To authenticate, pass your API key as the `x-api-key` header:

<MultiCodeEditorInteractive
  height={220}
  mqlCode={{
    url: 'https://github.com/microlinkhq',
    apiKey: 'YOUR_API_TOKEN'
  }}
/>

<Figcaption>You can enter your API key in any interactive example by clicking the key icon in the terminal toolbar.</Figcaption>

Throughout this guide, <ProBadge /> marks the features that need an API key, the free one included.

See the <Link href='/docs/api/basics/authentication' children='authentication' /> and <Link href='/docs/api/basics/rate-limit' children='rate limit' /> docs for details.

## Social media URLs

The link to a public post works like any other URL. Instagram, X, TikTok and LinkedIn can block automated requests. Without a key, a blocked request fails. With any API key, the free one included, the <Link href='/docs/api/parameters/proxy' children='proxy' /> retries the request when it detects the block, so use one for these networks.

<MultiCodeEditorInteractive
  height={220}
  mqlCode={{
    url: 'https://www.linkedin.com/posts/williamhgates_an-open-letter-to-congress-activity-7534539015228895233-jUNZ',
    apiKey: 'YOUR_API_TOKEN'
  }}
/>

The response for that LinkedIn post, trimmed to the normalized fields:

```json
{
  "title": "An open letter to Congress | Bill Gates | 350 comments",
  "description": "Addressing AI should be the highest priority of Congress. Today, I shared a letter outlining seven steps that members can take to harness AI for the benefit and safety of all Americans. | 350 comments on LinkedIn",
  "author": "Bill Gates",
  "publisher": "LinkedIn",
  "date": "2026-12-04T08:48:06.195Z",
  "image": {
    "url": "https://dms.licdn.com/playlist/vid/v2/D4E12AQHT_tUw78Deug/thumbnail-with-play-button-overlay-low/B4EaI.SzkdKUCM-/0/1796341447961?e=2147483647&v=beta&t=CWE3LiDN5TUIDZioe3q4jcdp0sWVzsSbrXMEY0L-NOk",
    "width": 640,
    "height": 360
  },
  "url": "https://www.linkedin.com/posts/williamhgates_an-open-letter-to-congress-activity-7534539015228895233-jUNZ"
}
```

<Figcaption>The comment count in the title and description is the one the page showed when this response was generated. A cached response keeps it for as long as its <Link href='/docs/api/parameters/ttl' children='ttl' />, 24 hours by default: pass <Link href='/docs/api/parameters/force' children='force' /> for the current count.</Figcaption>

The same call on a post from each network, with an API key:

| Network | Example URL | `author` | `publisher` | `image` |
|---------|-------------|----------|-------------|---------|
| X | `x.com/NASA/status/2113776971603689874` | NASA | X | 1200×675 |
| Instagram | `instagram.com/p/DKxwlfeyIbc/` | NASA Science | Instagram | 640×640 |
| TikTok | `tiktok.com/@scout2015/video/6718335390845095173` | Scout, Suki & Stella | TikTok | 540×960 |
| YouTube | `youtube.com/watch?v=aqz-KE-bpKQ` | Blender | YouTube | 1278×720 |
| LinkedIn | `linkedin.com/posts/williamhgates_…` | Bill Gates | LinkedIn | 640×360 |

Every one returned `title`, `description`, `date` and the canonical `url` as well. A deleted post does not return an error: the request succeeds, with empty fields or placeholder values such as a generic page title. The check that tells a real post apart depends on the network, and each one has its own guide with that check, the fields it returns and the ones it does not, in the <Link href='/use-cases/social-media' children='social media use cases' />.

## What's next

Pick the next step based on the result you want:

- **[Choosing fields](/docs/guides/metadata/choosing-fields)**: request only the normalized fields you actually need.
- **[Extending results](/docs/guides/metadata/extending-results)**: add custom fields, oEmbed HTML, color palettes, or site analysis.
- **[Delivery and response shaping](/docs/guides/metadata/delivery-and-response)**: keep the full JSON payload, filter it down, or return one field directly.
- **[Page preparation](/docs/guides/metadata/page-preparation)**: handle SPAs, dynamic pages, waits, and browser rendering behavior.
- **[Caching and performance](/docs/guides/metadata/caching-and-performance)**: tune freshness, cache behavior, and request speed.
- **[Private pages](/docs/guides/metadata/private-pages)**: extract metadata from logged-in or header-dependent pages safely.
- **[Troubleshooting](/docs/guides/metadata/troubleshooting)**: fix missing fields, wrong variants, timeouts, and blocked sites.

## See also

- <Link href='/docs/guides/data-extraction' children='Data extraction' />: if you need custom fields beyond the normalized metadata set.
- <Link href='/docs/guides/screenshot' children='Screenshot' />: if you need a visual capture alongside or instead of metadata.
- <Link href='/docs/guides/insights' children='Insights' />: if you want to analyze the technology stack or run a Lighthouse audit.
