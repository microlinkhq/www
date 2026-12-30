---
title: 'Embed: iframe parameter'
description: 'Return embed HTML and scripts from any oEmbed provider. Learn what the iframe field returns, how to show it safely, when to use it instead of a custom card, and which providers are supported.'
---

import { SdkExample } from 'components/markdown/SdkExample'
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

- `html`: the provider's markup.
- `scripts`: an array of `{ src, async, charset }` entries that some providers need. Empty for most video and audio providers; populated for Twitter, Instagram, and other widget-based embeds.

## Show the embed in its own frame

The markup comes from the provider, not from Microlink, and it can include scripts. Do not write it into your page with `innerHTML`. Show it in a frame, where its scripts cannot read or change your page.

<H4 forwardedAs='h3'>Vanilla JavaScript</H4>

Save this helper as `embed-frame.js`:

```js
const SANDBOX =
  'allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox allow-forms allow-presentation'

const ALLOW =
  'autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture; web-share'

const withHttps = url => url.replace(/^\/\//, 'https://')

const readMarkup = html => {
  const page = new DOMParser().parseFromString(html, 'text/html')
  for (const name of ['src', 'href']) {
    page.querySelectorAll(`[${name}^="//"]`).forEach(node => {
      node.setAttribute(name, withHttps(node.getAttribute(name)))
    })
  }
  return page
}

const playerUrl = player => {
  if (!player || !URL.canParse(player.src)) return null
  const url = new URL(player.src)
  const isProvider = url.protocol === 'https:' && url.origin !== location.origin
  return isProvider ? url.href : null
}

const documentUrl = (page, scripts) => {
  const included = [...page.scripts].map(script => script.getAttribute('src'))
  scripts
    .map(({ src }) => withHttps(src))
    .filter(src => !included.includes(src))
    .forEach(src => {
      const script = page.createElement('script')
      script.src = src
      page.body.append(script)
    })
  return `data:text/html;charset=utf-8,${encodeURIComponent(
    `<!doctype html>${page.documentElement.outerHTML}`
  )}`
}

export const createEmbedFrame = ({ html, scripts }) => {
  const page = readMarkup(html)
  const player = page.querySelector('iframe[src]')
  const url = playerUrl(player)
  const frame = document.createElement('iframe')
  frame.title = 'Embedded content'
  frame.sandbox = SANDBOX
  frame.allow = ALLOW
  frame.referrerPolicy = 'strict-origin-when-cross-origin'
  frame.width = (url && player.getAttribute('width')) || '100%'
  frame.height = (url && player.getAttribute('height')) || '480'
  frame.style.cssText = 'max-width: 100%; border: 0'
  frame.src = url ?? documentUrl(page, scripts)
  return frame
}
```

It covers the two shapes providers return:

- **A player** (YouTube, Spotify, Vimeo): the frame loads the player from the provider's own address.
- **A widget with scripts** (X, Instagram): the frame loads a `data:` document that holds the markup and its scripts. Without the scripts you get unstyled blockquotes.

A player keeps the `width` and `height` the provider hands out, and a widget starts at 100% wide and 480 pixels tall. Change `frame.width`, `frame.height` or `frame.style` to fit your layout.

Then add the frame to your page:

<SdkExample mqlCode={{
  url: 'https://www.youtube.com/watch?v=9P6rdqiybaw',
  meta: false,
  iframe: true
}}>

```js
import createClient from 'microlink.io'
import { createEmbedFrame } from './embed-frame.js'

const microlink = createClient()

const embed = await microlink.embed('https://www.youtube.com/watch?v=9P6rdqiybaw')

if (embed) {
  document.getElementById('embed').replaceChildren(createEmbedFrame(embed))
}
```

</SdkExample>

Do not swap the `data:` document for `srcdoc`. With `allow-same-origin`, a `srcdoc` frame shares your page's origin and is no longer isolated.

<H4 forwardedAs='h3'>React</H4>

```jsx
import { useEffect, useRef } from 'react'
import createClient from 'microlink.io'
import { createEmbedFrame } from './embed-frame.js'

const microlink = createClient()

function ProviderEmbed ({ url }) {
  const containerRef = useRef(null)

  useEffect(() => {
    const container = containerRef.current
    let cancelled = false
    microlink.embed(url).then(embed => {
      if (cancelled || !embed) return
      container.replaceChildren(createEmbedFrame(embed))
    })
    return () => {
      cancelled = true
      container.replaceChildren()
    }
  }, [url])

  return <div ref={containerRef} />
}
```

<H4 forwardedAs='h3'>Server-side rendering</H4>

If you SSR the page, write the embed as escaped data. The browser then builds the frame with no second request:

```js
const escapeHtml = value =>
  String(value).replace(/[&<>"']/g, char => `&#${char.charCodeAt(0)};`)

const { title } = await microlink.metadata(url)
const embed = await microlink.embed(url)

res.send(`
  <article>
    <h1>${escapeHtml(title)}</h1>
    <div id="embed" data-embed="${escapeHtml(JSON.stringify(embed ?? null))}"></div>
  </article>
  <script type="module">
    import { createEmbedFrame } from '/embed-frame.js'
    const container = document.getElementById('embed')
    const embed = JSON.parse(container.dataset.embed)
    if (embed) container.replaceChildren(createEmbedFrame(embed))
  </script>
`)
```

## When to use iframe vs Embed SDK vs custom HTML

| If you want | Use |
|-------------|-----|
| The provider's *real* interactive player or widget | iframe parameter (this page) |
| A drop-in component with fetching, lazy-loading, and theming | <Link href='/docs/guides/embed/sdk' children='Embed SDK' /> with `media="iframe"` |
| A static rich card, fully styled by you | <Link href='/docs/guides/embed/metadata-api' children='metadata API + custom HTML' /> |

The Embed SDK and the iframe parameter are not alternatives: the Embed SDK consumes the same `iframe` field internally when you set `media="iframe"`. Pick the Embed SDK if you want the wrapping component to also handle the loading state, lazy-loading, and CSS theming. Pick the raw `iframe` parameter if you want the markup and nothing else.

The Embed SDK writes that markup and its scripts into your page, not into a frame. Use it for URLs you trust, and use [the frame helper](#show-the-embed-in-its-own-frame) for URLs your users submit.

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
  container.replaceChildren(createEmbedFrame(embed))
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

The HTML mirrors what the provider hands out via oEmbed. Microlink does not filter it, so treat it like any other third-party code:

- Show it in a [frame](#show-the-embed-in-its-own-frame), never with `innerHTML` or `dangerouslySetInnerHTML`.
- Apply a strict <Link href='https://developer.mozilla.org/en-US/docs/Web/HTTP/CSP' children='Content Security Policy' /> whose `frame-src` lists only the providers you embed, plus `data:` for widgets. The `data:` frame inherits your policy, so a policy with `script-src` must also allow each widget's script hosts. An X post needs both `platform.x.com` and `platform.twitter.com`. The inline script of the server-side example then needs a nonce or its own file.
- Embed only URLs from sources you trust when your users can submit them.
- Use the `nocookie` variants where the provider supports them, such as `youtube-nocookie.com`, when privacy matters.

## Next step

For a wrapper component that handles the iframe injection plus loading/lazy/theming for you, see <Link href='/docs/guides/embed/sdk' children='Embed SDK' />.
