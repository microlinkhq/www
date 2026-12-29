---
title: 'lighthouse'
description: 'Run a full Lighthouse report for any URL with the Microlink SDK, choosing categories and audits and getting the report as JSON, HTML, or CSV.'
---

import { SdkExample } from 'components/markdown/SdkExample'

A full [Lighthouse](https://developers.google.com/web/tools/lighthouse) report for any URL:

<SdkExample mqlCode={{
  url: 'https://example.com',
  meta: false,
  insights: {
    technologies: false,
    lighthouse: true
  }
}}>

```js
const report = await microlink.lighthouse('https://example.com')

console.log(report.categories.performance.score)
```

</SdkExample>

It resolves to the Lighthouse result object (`categories`, `audits`, `timing`, and the rest) serialized as JSON by default, which [lighthouse.microlink.io](https://lighthouse.microlink.io) can render as a shareable page.

## Options

- `onlyCategories` `<string[]>`: runs only the given categories, e.g. `['performance', 'accessibility']`.
- `onlyAudits` `<string[]>`: runs only the given audits.
- `skipAudits` `<string[]>`: skips the given audits.
- `output` `<string> | <string[]>`: the report format: `'json'`, `'html'`, or `'csv'` (default: `'json'`).

Any [shared option](/docs/sdk/getting-started/options) applies too. A report reflects the emulated [device](/docs/api/parameters/device), and it's expensive enough to be worth a long [ttl](/docs/api/parameters/ttl).

## Examples

Audit just two categories and get the report as a self-contained HTML page:

<SdkExample mqlCode={{
  url: 'https://example.com',
  meta: false,
  insights: {
    technologies: false,
    lighthouse: {
      onlyCategories: ['performance', 'accessibility'],
      output: 'html'
    }
  }
}}>

```js
const report = await microlink.lighthouse('https://example.com', {
  onlyCategories: ['performance', 'accessibility'],
  output: 'html'
})
```

</SdkExample>

The Core Web Vitals of a page on a phone, cached for a day:

<SdkExample mqlCode={{
  url: 'https://example.com',
  device: 'iPhone 11',
  ttl: '1d',
  meta: false,
  insights: {
    technologies: false,
    lighthouse: {
      onlyAudits: [
        'largest-contentful-paint',
        'cumulative-layout-shift',
        'total-blocking-time'
      ]
    }
  }
}}>

```js
const { audits } = await microlink.lighthouse('https://example.com', {
  device: 'iPhone 11',
  onlyAudits: ['largest-contentful-paint', 'cumulative-layout-shift', 'total-blocking-time'],
  ttl: '1d'
})

for (const { title, displayValue } of Object.values(audits)) console.log(title, displayValue)
```

</SdkExample>

Other [Lighthouse settings](https://github.com/GoogleChrome/lighthouse/blob/master/docs/configuration.md), such as `preset`, aren't routed by the SDK yet; call the API directly with `insights.lighthouse.preset` when you need them, as shown on the [lighthouse parameter](/docs/api/parameters/insights/lighthouse) page.

See the [lighthouse parameter](/docs/api/parameters/insights/lighthouse) for the underlying API and [Lighthouse reports](/docs/guides/insights/lighthouse-reports) in the insights guide.
