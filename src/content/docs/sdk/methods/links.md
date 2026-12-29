---
title: 'links'
description: 'Get every link on a page as an array of absolute, deduplicated URLs with the Microlink SDK, optionally scoped to a CSS selector.'
---

import { SdkExample } from 'components/markdown/SdkExample'

Sweeps every `a` element and returns each `href` as an absolute, deduped URL:

<SdkExample mqlCode={{
  url: 'https://microlink.io',
  meta: false,
  data: {
    links: {
      selectorAll: 'a',
      attr: 'href',
      type: 'url'
    }
  }
}}>

```js
const links = await microlink.links('https://microlink.io')
```

</SdkExample>

Relative hrefs are resolved against the page URL, and values that don't parse as a URL (`mailto:`, `javascript:`, empty anchors) are dropped by the `'url'` [type](/docs/sdk/methods/extract/type).

## Options

Override the default rule of `selectorAll: 'a'`, `attr: 'href'`, and `type: 'url'` with [selectorAll](/docs/sdk/methods/extract/selectorAll), [selector](/docs/sdk/methods/extract/selector), [attr](/docs/sdk/methods/extract/attr), or [type](/docs/sdk/methods/extract/type).

## Examples

Only the navigation links:

<SdkExample mqlCode={{
  url: 'https://microlink.io',
  meta: false,
  data: {
    links: {
      selectorAll: 'nav a',
      attr: 'href',
      type: 'url'
    }
  }
}}>

```js
const links = await microlink.links('https://microlink.io', {
  selectorAll: 'nav a'
})
```

</SdkExample>

Links on a client-side rendered page:

<SdkExample mqlCode={{
  url: 'https://quotes.toscrape.com/js/',
  prerender: true,
  waitForSelector: '.quote a',
  meta: false,
  data: {
    links: {
      selectorAll: 'a',
      attr: 'href',
      type: 'url'
    }
  }
}}>

```js
const links = await microlink.links('https://quotes.toscrape.com/js/', {
  prerender: true,
  waitForSelector: '.quote a'
})
```

</SdkExample>

External links only, filtered on your side:

<SdkExample mqlCode={{
  url: 'https://microlink.io',
  meta: false,
  data: {
    links: {
      selectorAll: 'a',
      attr: 'href',
      type: 'url'
    }
  }
}}>

```js
const { hostname } = new URL('https://microlink.io')
const links = await microlink.links('https://microlink.io')
const external = links.filter(link => new URL(link).hostname !== hostname)
```

</SdkExample>

It reads one page. To go beyond it and list pages across the site, use [sitemap](/docs/sdk/methods/sitemap).

For each link's text alongside its URL, write a nested rule with [extract](/docs/sdk/methods/extract).
