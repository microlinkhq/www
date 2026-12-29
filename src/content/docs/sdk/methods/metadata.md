---
title: 'metadata'
description: 'Get unified metadata for any URL with the Microlink SDK: title, description, image, logo, author, publisher, date, and language, normalized from Open Graph, Twitter Cards, JSON-LD, and HTML.'
---

import { SdkExample } from 'components/markdown/SdkExample'

Unified metadata from Open Graph, Twitter Cards, JSON-LD, and the HTML itself, normalized into one predictable shape:

<SdkExample mqlCode={{
  url: 'https://vercel.com'
}}>

```js
const { title, description, image } = await microlink.metadata('https://vercel.com')
```

</SdkExample>

It resolves to the [data fields](/docs/api/getting-started/data-fields) object (`title`, `description`, `lang`, `author`, `publisher`, `image`, `logo`, `date`, and `url`), with every image field expanded into an asset object carrying `url`, `type`, `width`, `height`, `size`, and `size_pretty`:

<SdkExample mqlCode={{
  url: 'https://github.com/microlinkhq'
}}>

```js
const { image, logo } = await microlink.metadata('https://github.com/microlinkhq')

console.log(image.url, image.width, image.height, image.size_pretty)
console.log(logo.url)
```

</SdkExample>

Fields that cannot be detected come back as `null`, so destructuring is always safe.

## Options

It has no method-specific options: every key is a top-level API parameter, so the whole [shared options](/docs/sdk/getting-started/options) set applies. A few of them are especially useful here.

- [meta](/docs/api/parameters/meta) `<object>`: restricts detection to specific fields, or excludes some, to make the call cheaper.
- [palette](/docs/api/parameters/palette) `<boolean>`: adds dominant colors and accessible color pairs to every image field (default: `false`).
- [video](/docs/api/parameters/video) `<boolean>`: adds a `video` field with the primary video of the page as a direct asset (default: `false`).
- [audio](/docs/api/parameters/audio) `<boolean>`: adds an `audio` field with the primary audio track as a direct asset (default: `false`).
- [prerender](/docs/api/parameters/prerender) `<boolean> | <string>`: forces a headless browser for client-side rendered pages whose metadata only exists after JavaScript runs (default: `'auto'`).

Only detect the fields you need:

<SdkExample mqlCode={{
  url: 'https://x.com/microlinkhq',
  meta: {
    title: true,
    author: true
  }
}}>

```js
const { title, author } = await microlink.metadata('https://x.com/microlinkhq', {
  meta: { title: true, author: true }
})
```

</SdkExample>

Add accessible color pairs to every image, ready to theme a preview card:

<SdkExample mqlCode={{
  url: 'https://vercel.com',
  palette: true
}}>

```js
const { image } = await microlink.metadata('https://vercel.com', {
  palette: true
})

console.log(image.palette, image.background_color, image.color)
```

</SdkExample>

Get the primary video along with the rest of the metadata, instead of a separate [video](/docs/sdk/methods/video) call:

<SdkExample mqlCode={{
  url: 'https://www.youtube.com/watch?v=9P6rdqiybaw',
  video: true
}}>

```js
const microlink = createClient({ apiKey: process.env.MICROLINK_API_KEY })

const { title, video } = await microlink.metadata('https://www.youtube.com/watch?v=9P6rdqiybaw', {
  video: true
})

console.log(video.url, video.duration_pretty)
```

</SdkExample>

A YouTube video that blocks datacenter traffic needs an [API key](/docs/api/basics/authentication), the free one included. Without one, the call fails with [EPROXYNEEDED](/docs/api/basics/error-codes#eproxyneeded).

## Extending the result

Combine `metadata` with your own [extraction rules](/docs/sdk/methods/extract) when the normalized fields are not enough. [extract](/docs/sdk/methods/extract) returns only your fields; to get both at once, pass the rules as `data` and the normalized fields ride along:

<SdkExample mqlCode={{
  url: 'https://books.toscrape.com/catalogue/a-light-in-the-attic_1000/index.html',
  data: {
    price: {
      selector: '.price_color',
      attr: 'text',
      type: 'number'
    }
  }
}}>

```js
const { title, price } = await microlink.metadata('https://books.toscrape.com/catalogue/a-light-in-the-attic_1000/index.html', {
  data: {
    price: { selector: '.price_color', attr: 'text', type: 'number' }
  }
})
```

</SdkExample>

See the [metadata guide](/docs/guides/metadata) for choosing fields, page preparation, caching, and private pages.
