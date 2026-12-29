---
title: 'phones'
description: 'Get every phone number found on a page in international format with the Microlink SDK, and read local numbers from one or several countries.'
---

import { SdkExample } from 'components/markdown/SdkExample'

Reads the `tel:` links and the text of the page, and returns every phone number found in international format, without duplicates:

<SdkExample mqlCode={{
  url: 'https://web.mit.edu/contact/',
  meta: false,
  data: {
    phones: {
      selector: 'body',
      type: [
        'phone',
        {
          country: 'US'
        }
      ]
    }
  }
}}>

```js
const phones = await microlink.phones('https://web.mit.edu/contact/', {
  country: 'US'
})

console.log(phones)
// => ['+16172531000']
```

</SdkExample>

When the page has no numbers, it resolves to an empty list.

## Options

### country

Type: `<string>` | `<string[]>`

The two-letter code of the country whose local numbers to read. Without it, only the numbers written with `+` are returned, because a local number does not say its country. A local number without separators, such as `6175425942`, is only read from a `tel:` link, because in text it looks like any other number.

Pass a list of up to 5 when the page mixes countries. The first country that accepts a number wins, so put the most likely one first:

<SdkExample mqlCode={{
  url: 'https://web.mit.edu/contact/',
  meta: false,
  data: {
    phones: {
      selector: 'body',
      type: [
        'phone',
        {
          country: ['US', 'ES']
        }
      ]
    }
  }
}}>

```js
const phones = await microlink.phones('https://web.mit.edu/contact/', {
  country: ['US', 'ES']
})
```

</SdkExample>

An unknown country, or more than 5, throws a [MicrolinkError](/docs/sdk/getting-started/errors) with the code [EINVALQUERY](/docs/api/basics/error-codes#einvalquery).

### Where to look

Override the default `selector: 'body'` with [selector](/docs/sdk/methods/extract/selector), [selectorAll](/docs/sdk/methods/extract/selectorAll), or [attr](/docs/sdk/methods/extract/attr). To get phone numbers next to other fields, use the [phone type](/docs/sdk/methods/extract/type#phone-numbers) in [extract](/docs/sdk/methods/extract).

## Examples

From the command line, repeat `--country` for several countries:

```bash
npx microlink.io phones https://web.mit.edu/contact/ --country=US --country=ES
```
