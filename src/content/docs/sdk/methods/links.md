---
title: 'links'
description: 'Get every link on a page as an array of absolute, deduplicated URLs with the Microlink SDK, optionally scoped to a CSS selector.'
---

Sweeps every `a` element and returns each `href` as an absolute, deduped URL:

```js
const links = await microlink.links('https://microlink.io')
```

Relative hrefs are resolved against the page URL, and values that don't parse as a URL (`mailto:`, `javascript:`, empty anchors) are dropped by the `'url'` [type](/docs/sdk/methods/extract/type).

## Options

Override the default rule of `selectorAll: 'a'`, `attr: 'href'`, and `type: 'url'` with [selectorAll](/docs/sdk/methods/extract/selectorAll), [selector](/docs/sdk/methods/extract/selector), [attr](/docs/sdk/methods/extract/attr), or [type](/docs/sdk/methods/extract/type).

## Examples

Only the navigation links:

```js
const links = await microlink.links('https://microlink.io', {
  selectorAll: 'nav a'
})
```

Links on a client-side rendered page:

```js
const links = await microlink.links('https://app.example.com', {
  prerender: true,
  waitForSelector: 'main a'
})
```

External links only, filtered on your side:

```js
const { hostname } = new URL('https://microlink.io')
const links = await microlink.links('https://microlink.io')
const external = links.filter(link => new URL(link).hostname !== hostname)
```

For each link's text alongside its URL, write a nested rule with [extract](/docs/sdk/methods/extract).
