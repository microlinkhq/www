---
title: 'brand'
description: 'Get the design of any URL with the Microlink SDK: logo variants, colors, fonts and type scale, layout and component styles, read from the rendered page.'
---

import { SdkExample } from 'components/markdown/SdkExample'

The design of any URL, ready to replicate. The result is an object with the page's `colorScheme` and five groups: `logo`, `colors`, `typography`, `layout` and `components`:

<SdkExample mqlCode={{
  url: 'https://stripe.com',
  meta: false,
  brand: true
}}>

```js
const { colors, typography } = await microlink.brand('https://stripe.com')
```

</SdkExample>

Each group is read from the rendered page, with its stylesheets and fonts loaded, so the values are the ones the browser applies. It resolves to `null` when the URL is not an HTML page, such as a PDF or an image.

## Options

Every group is on. Set one to `false` to skip it, and the request does less work:

- [logo](/docs/api/parameters/brand/logo) `<boolean>`: the logo variants `icon`, `wordmark` and `dark`.
- [colors](/docs/api/parameters/brand/colors) `<boolean>`: the color roles, such as `primary`, `background` and `text`, the `palette` with the share of the page each color covers, and the CSS `variables`.
- [typography](/docs/api/parameters/brand/typography) `<boolean>`: the `fonts` with their files, and the type `scale` from `display` to `code`.
- [layout](/docs/api/parameters/brand/layout) `<boolean>`: spacing, radius, shadows, container width, breakpoints and motion.
- [components](/docs/api/parameters/brand/components) `<boolean>`: the computed styles of buttons, links, inputs, cards and the navigation bar, with `hover` and `focus` states.

The method sends them as `brand.logo=false` and so on. Every other option stays at the top level of the request.

Any [shared option](/docs/sdk/getting-started/options) applies too. [colorScheme](/docs/api/parameters/colorScheme) set to `'dark'` reads the dark theme, and [device](/docs/api/parameters/device) or [viewport](/docs/api/parameters/viewport) read the design at another breakpoint.

## Examples

The colors and the type scale only, from the dark theme:

<SdkExample mqlCode={{
  url: 'https://stripe.com',
  colorScheme: 'dark',
  meta: false,
  brand: {
    logo: false,
    layout: false,
    components: false
  }
}}>

```js
const { colorScheme, colors, typography } = await microlink.brand('https://stripe.com', {
  colorScheme: 'dark',
  logo: false,
  layout: false,
  components: false
})

console.log(colorScheme, colors.primary, typography.scale.h1)
```

</SdkExample>

The design next to the rest of the metadata, in one [metadata](/docs/sdk/methods/metadata) call:

<SdkExample mqlCode={{
  url: 'https://stripe.com',
  brand: {
    components: false
  }
}}>

```js
const { title, brand } = await microlink.metadata('https://stripe.com', {
  brand: { components: false }
})
```

</SdkExample>

From the command line, each group has a `--no-<group>` flag:

```bash
npx microlink.io brand https://stripe.com --colorScheme=dark --no-components
```

The [brand parameter](/docs/api/parameters/brand) describes every field of the response, and the [DESIGN.md generator](/tools/design-md) shows it for any site without writing code.
