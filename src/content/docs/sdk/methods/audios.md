---
title: 'audios'
description: 'Get every audio source on a page as an array of absolute URLs with the Microlink SDK.'
---

import { SdkExample } from 'components/markdown/SdkExample'

Sweeps `audio` elements and their `source` children, returning each `src` as an absolute, deduped URL:

<SdkExample mqlCode={{
  url: 'https://www.w3schools.com/html/html5_audio.asp',
  meta: false,
  data: {
    audios: {
      selectorAll: ['audio[src]', 'audio source[src]'],
      attr: 'src',
      type: 'url'
    }
  }
}}>

```js
const audios = await microlink.audios('https://www.w3schools.com/html/html5_audio.asp')
```

</SdkExample>

## Options

Override the default rule of `selectorAll: ['audio[src]', 'audio source[src]']`, `attr: 'src'`, and `type: 'url'` with [selectorAll](/docs/sdk/methods/extract/selectorAll), [selector](/docs/sdk/methods/extract/selector), [attr](/docs/sdk/methods/extract/attr), or [type](/docs/sdk/methods/extract/type).

## Examples

Every episode file linked from a podcast archive, where the audio lives in plain links rather than `audio` elements:

<SdkExample mqlCode={{
  url: 'https://samplelib.com/sample-mp3.html',
  meta: false,
  data: {
    audios: {
      selectorAll: 'a[href$=".mp3"]',
      attr: 'href',
      type: 'url'
    }
  }
}}>

```js
const episodes = await microlink.audios('https://samplelib.com/sample-mp3.html', {
  selectorAll: 'a[href$=".mp3"]',
  attr: 'href'
})
```

</SdkExample>

This sweeps the markup; a Spotify page has no `audio` element with a direct source. For the primary track of such a page, resolved through the provider, use [audio](/docs/sdk/methods/audio).
