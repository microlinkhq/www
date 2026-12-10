---
title: 'Embed: iframe parameter'
description: 'Return ready-to-inject embed HTML and scripts from any oEmbed provider. Learn what the iframe field returns, how to inject it, when to use it instead of a custom card, and which providers are supported.'
---

import { Figcaption } from 'components/markdown/Figcaption'
import { MultiCodeEditorInteractive } from 'components/markdown/MultiCodeEditorInteractive'
import { Iframe } from 'components/markdown/Iframe'
import { Link } from 'components/elements/Link'

The `iframe` parameter asks Microlink to discover the provider's official interactive embed for the target URL: a real YouTube player, a Spotify track, a Tweet widget, a Vimeo video. When discovery succeeds, the response includes a new `iframe` field with HTML and any required scripts.

This is the right path when the goal is *the experience the source provides*: playable media, interactive widgets, or anything that is not just a thumbnail and title. If you want a wrapper component that handles the injection for you, see <Link href='/docs/guides/embed/sdk' children='Embed SDK' /> with `media='iframe'`. If you want a styled card built from JSON, see <Link href='/docs/guides/embed/metadata-api' children='metadata API + custom HTML' />.

## What the iframe field returns

<MultiCodeEditorInteractive mqlCode={{
  url: 'https://open.spotify.com/track/3BovdzfaX4jb5KFQwoPfAw',
  iframe: true
}} />

<Iframe
  src="https://open.spotify.com/embed/track/3BovdzfaX4jb5KFQwoPfAw?utm_source=oembed"
  allowFullScreen
/>

<Figcaption>The discovered iframe is rendered above. The response payload contains the markup that produced it.</Figcaption>

The `iframe` object has two subfields:

```json
{
  "iframe": {
    "html": "<iframe width=\"100%\" height=\"152\" src=\"https://open.spotify.com/embed/track/3BovdzfaX4jb5KFQwoPfAw?utm_source=oembed\" ...></iframe>",
    "scripts": []
  }
}
```

- `html`: the markup to inject into the page.
- `scripts`: an array of `{ src, async, charset }` entries that some providers need. Empty for most video and audio providers; populated for Twitter, Instagram, and other widget-based embeds.

## Inject the iframe HTML

The simplest pattern: fetch the data server-side, pass `iframe.html` to the client, and inject it.

<H4 forwardedAs='h3'>Vanilla JavaScript</H4>

```js
import createClient from 'microlink.io'

const microlink = createClient()

const embed = await microlink.embed(url)

if (embed) {
  document.getElementById('embed').innerHTML = embed.html

  embed.scripts.forEach(({ src, async, charset }) => {
    if (document.querySelector(`script[src="${src}"]`)) return
    const script = document.createElement('script')
    script.src = src
    if (async) script.async = true
    if (charset) script.charset = charset
    document.head.appendChild(script)
  })
}
```

The script step is what makes Twitter, Instagram, and similar widgets actually render. Without it you get unstyled blockquotes.

<H4 forwardedAs='h3'>React</H4>

```jsx
import { useEffect, useState } from 'react'
import createClient from 'microlink.io'

const microlink = createClient()

function ProviderEmbed ({ url }) {
  const [iframe, setIframe] = useState(null)

  useEffect(() => {
    let cancelled = false
    microlink.embed(url).then(embed => {
      if (cancelled) return
      setIframe(embed)
      embed?.scripts?.forEach(({ src, async, charset }) => {
        if (document.querySelector(`script[src="${src}"]`)) return
        const s = document.createElement('script')
        s.src = src
        if (async) s.async = true
        if (charset) s.charset = charset
        document.head.appendChild(s)
      })
    })
    return () => { cancelled = true }
  }, [url])

  if (!iframe) return null
  return <div dangerouslySetInnerHTML={{ __html: iframe.html }} />
}
```

For React, the Embed SDK already handles this. See <Link href='/docs/guides/embed/sdk' children='Embed SDK' /> and pass `media="iframe"`.

<H4 forwardedAs='h3'>Server-side rendering</H4>

If you SSR the page, write the HTML and the script tags directly into the response, no client fetch needed:

```js
const escapeHtml = value =>
  String(value).replace(/[&<>"']/g, char => `&#${char.charCodeAt(0)};`)

const { title } = await microlink.metadata(url)
const { html = '', scripts = [] } = (await microlink.embed(url)) ?? {}

res.send(`
  <article>
    <h1>${escapeHtml(title)}</h1>
    ${html}
    ${scripts.map(s => `<script async src="${escapeHtml(s.src)}"></script>`).join('')}
  </article>
`)
```

## When to use iframe vs Embed SDK vs custom HTML

| If you want | Use |
|-------------|-----|
| The provider's *real* interactive player or widget | iframe parameter (this page) |
| A drop-in component with fetching, lazy-loading, and theming | <Link href='/docs/guides/embed/sdk' children='Embed SDK' /> with `media="iframe"` |
| A static rich card, fully styled by you | <Link href='/docs/guides/embed/metadata-api' children='metadata API + custom HTML' /> |

The Embed SDK and the iframe parameter are not alternatives: the Embed SDK consumes the same `iframe` field internally when you set `media="iframe"`. Pick the Embed SDK if you want the wrapping component to also handle the loading state, lazy-loading, and CSS theming. Pick the raw `iframe` parameter if you want the markup and nothing else.

## Customize the iframe with oEmbed options

The iframe parameter accepts an object that forwards consumer options to the oEmbed endpoint:

<MultiCodeEditorInteractive mqlCode={{
  url: 'https://open.spotify.com/track/3BovdzfaX4jb5KFQwoPfAw',
  iframe: {
    maxWidth: 350
  }
}} />

<Figcaption>Each provider chooses which options it honors. <code>maxWidth</code> and <code>maxHeight</code> are the most widely supported.</Figcaption>

See the <Link href='https://oembed.com/' children='oEmbed specification' /> for the full list of consumer parameters.

## Social media posts

A post URL returns the network's own embed. Instagram, X, TikTok and LinkedIn can block automated requests, and with any API key, the free one included, the <Link href='/docs/api/parameters/proxy' children='proxy' /> retries a request when it detects the block:

<MultiCodeEditorInteractive height={220} mqlCode={{
  url: 'https://www.youtube.com/shorts/_hFKxXG_SrY',
  iframe: true,
  apiKey: 'YOUR_API_TOKEN'
}} />

What came back for a post on each network:

| Network | Example URL | `iframe.html` | `iframe.scripts` |
|---------|-------------|---------------|------------------|
| X | `x.com/NASA/status/2113776971603689874` | `<blockquote class="twitter-tweet">` with the text of the post | `platform.x.com/widgets.js` |
| Instagram | `instagram.com/p/DKxwlfeyIbc/` | `<blockquote class="instagram-media">` | `platform.instagram.com/en_US/embeds.js` |
| TikTok | `tiktok.com/@scout2015/video/6718335390845095173` | `<iframe>` of the TikTok player, 325×578 | none |
| YouTube | `youtube.com/watch?v=aqz-KE-bpKQ` | `<iframe>` of the YouTube player, 200×113 | none |
| YouTube Shorts | `youtube.com/shorts/_hFKxXG_SrY` | `<iframe>` of the YouTube player, 113×200 | none |
| LinkedIn | `linkedin.com/posts/williamhgates_…` | `iframe` is `null` | none |

The width and height are the ones the provider's oEmbed hands out: size the iframe with CSS. For a Short, keep the vertical 9:16 box, as the <Link href='/tools/embed-url/youtube-shorts' children='YouTube Shorts embed tool' /> does. A LinkedIn post comes back without an iframe, so render a card from its metadata instead.

## When iframe discovery fails

Not every URL has an oEmbed endpoint. If discovery fails, the `iframe` field is absent from the response. The rest of the metadata is still returned.

Plan your code for both shapes:

```js
const embed = await microlink.embed(url)

if (embed) {
  container.innerHTML = embed.html
} else {
  // fall back to a custom card built from title / image / description
  container.innerHTML = renderCard(await microlink.metadata(url))
}
```

The full provider list lives in the <Link href='/docs/api/parameters/iframe#providers-supported' children='iframe parameter reference' />: 280+ providers including YouTube, Spotify, Twitter/X, Vimeo, Instagram, TikTok, Figma, CodeSandbox, CodePen, Reddit, Pinterest, Behance, Dribbble, TED, SoundCloud, and Mixcloud. Each one has its own page in the <Link href='/embed/providers' children='embed providers directory' />.

## Pair iframe with metadata in one call

You usually want both: the iframe for playback, the metadata for the surrounding card frame:

<MultiCodeEditorInteractive height={300} mqlCode={{
  url: 'https://open.spotify.com/track/3BovdzfaX4jb5KFQwoPfAw',
  iframe: true,
  palette: true
}} />

<Figcaption>One request returns the player, the title and description, the publisher logo, and brand colors, enough to render a full provider-styled card.</Figcaption>

This is also why the Embed SDK works the way it does: it requests `iframe`, `audio`, `video`, `image`, `logo` together and picks the best media available per URL.

## Security and sandboxing

Injecting third-party HTML and scripts is intentional here: that is how the player renders. To reduce blast radius:

- Apply a strict <Link href='https://developer.mozilla.org/en-US/docs/Web/HTTP/CSP' children='Content Security Policy' /> that allowlists only the providers you embed.
- Add `sandbox` to the iframe element if you want to restrict navigation or popups.
- Strip query parameters that could leak referrer data when privacy matters (use the `nocookie` variants where the provider supports them, e.g. `youtube-nocookie.com`).

The HTML returned by Microlink mirrors what the provider hands out via oEmbed, so the security posture is the same as if you embedded the provider directly.

## Next step

For a wrapper component that handles the iframe injection plus loading/lazy/theming for you, see <Link href='/docs/guides/embed/sdk' children='Embed SDK' />.
