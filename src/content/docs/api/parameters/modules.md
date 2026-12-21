---
title: 'modules'
description: 'Inject JavaScript modules into a webpage during the rendering process.'
---

import { MultiCodeEditorInteractive } from 'components/markdown/MultiCodeEditorInteractive'
import { Type, TypeContainer } from 'components/markdown/Type'

Type: <TypeContainer><Type children='<string>'/> | <Type children='<string[]>'/></TypeContainer>

Injects [&lt;script type="module"&gt;](https://v8.dev/features/modules) into the browser page over the target [url](/docs/api/parameters/url).

Modules need an [API key](/docs/api/basics/authentication), and the free one works. Without one, the request fails with [EMODULES](/docs/api/basics/error-codes#emodules) before anything runs.

<MultiCodeEditorInteractive mqlCode={{
    apiKey: 'YOUR_API_TOKEN',
    url: 'https://microlink.io',
    screenshot: true,
  modules: [
    'https://cdn.jsdelivr.net/npm/@microlink/mql@0.3.12/src/browser.js', 
    "document.body.style.backgroundColor = 'red'"
  ]
  }} />

The code to be injected can be defined as:

- Inline code (e.g., `"document.body.style.backgroundColor = 'red'"`).
- Absolute URLs (e.g., `'https://cdn.jsdelivr.net/npm/@microlink/mql@0.3.12/src/browser.js'`).
