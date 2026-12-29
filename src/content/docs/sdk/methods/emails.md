---
title: 'emails'
description: 'Get every email address found on a page as an array of bare strings with the Microlink SDK, from mailto links and plain text alike.'
---

import { SdkExample } from 'components/markdown/SdkExample'

Scans the whole document (`mailto:` links and plain text) and returns every address found as a bare string, with any `mailto:` prefix stripped:

<SdkExample mqlCode={{
  url: 'https://microlink.io',
  meta: false,
  data: {
    emails: {
      selector: 'html',
      attr: 'html',
      type: 'email'
    }
  }
}}>

```js
const emails = await microlink.emails('https://microlink.io')

console.log(emails)
// => ['hello@microlink.io', 'up@dashboard.microlink.io', 'you@domain.com']
```

</SdkExample>

## Options

Override the default rule of `selector: 'html'`, `attr: 'html'`, and `type: 'email'` with [selectorAll](/docs/sdk/methods/extract/selectorAll), [selector](/docs/sdk/methods/extract/selector), [attr](/docs/sdk/methods/extract/attr), or [type](/docs/sdk/methods/extract/type). The `'email'` type is what turns the swept HTML into addresses, so keep it when changing the scope.

## Examples

Only the addresses in the footer:

<SdkExample mqlCode={{
  url: 'https://microlink.io',
  meta: false,
  data: {
    emails: {
      selector: 'footer',
      attr: 'html',
      type: 'email'
    }
  }
}}>

```js
const emails = await microlink.emails('https://microlink.io', {
  selector: 'footer'
})
```

</SdkExample>

Render a contact page and wait for its content before reading it:

<SdkExample mqlCode={{
  url: 'https://www.python.org/about/help/',
  prerender: true,
  waitForSelector: '#content',
  meta: false,
  data: {
    emails: {
      selector: 'html',
      attr: 'html',
      type: 'email'
    }
  }
}}>

```js
const emails = await microlink.emails('https://www.python.org/about/help/', {
  prerender: true,
  waitForSelector: '#content'
})
```

</SdkExample>

Obfuscated addresses (`name [at] domain [dot] com`, images, or JavaScript-assembled links) are not detected. For those, run your own logic against the rendered page with [function](/docs/sdk/methods/function).
