---
title: 'Introducing network: read the API behind a page'
subtitle: 'Read the JSON a page loads in the background'
description: 'Get the data a page loads from its own API with one Microlink parameter. Send a URL pattern, and read the JSON behind the page instead of its HTML.'
authors:
  - kiko
date: '2026-12-27'
---

import { MultiCodeEditorInteractive } from 'components/markdown/MultiCodeEditorInteractive'

Starting today, the Microlink API can return the data a page loads in the background. Add [network](/docs/api/parameters/network) to a request with the URL you want to match, and you get the answer of the page's own API, usually clean JSON.

<MultiCodeEditorInteractive
  mqlCode={{
    url: 'https://quotes.toscrape.com/scroll',
    network: 'https://quotes.toscrape.com/api/*',
    meta: false
  }}
/>

**TL;DR**

- [Matching responses](/docs/api/parameters/network#the-response) come back with their address, status, headers and body. A JSON body is already parsed.
- [Patterns](/docs/api/parameters/network#patterns) say which calls you want. Send up to **10** in one request.
- [The cost](/docs/api/parameters/network#cost-and-speed) is **1 request**, whatever the number of responses.
- [An API key](/docs/api/basics/authentication) is needed, and the free one works.

## The page is empty, the data is not

Many pages arrive almost empty, then ask their own API for the content with an XHR or fetch call. To read them from the HTML, you wait for the page to finish and write a selector for each field. When the design changes, the selectors break.

The API behind the page already has those fields, with names. The network parameter gives you that answer.

## One pattern, the same request

The page of [serde](https://crates.io/crates/serde), a Rust package, loads its details this way. Pass the page and a pattern for the call:

<MultiCodeEditorInteractive
  mqlCode={{
    url: 'https://crates.io/crates/serde',
    network: 'https://crates.io/api/v1/crates/serde?*',
    meta: false
  }}
/>

The answer has the name of the package, its repository and the date it was created, each in its own field.

A pattern is a full URL, and an asterisk matches any text. Without an asterisk, it has to match the whole URL.

## Find the call to match

1. Open the page in your browser and open the developer tools.
2. In the **Network** tab, select **Fetch/XHR** and reload the page.
3. Copy the URL of the call that has your data, and put an asterisk where it can change.

The [page API guide](/docs/guides/data-extraction/page-api) goes through each step, and says what to check when nothing matches.

## Up to 100 responses in one request

- The calls the page makes while it opens are read. If a call starts after a click or a scroll, add [click](/docs/api/parameters/click) or [scroll](/docs/api/parameters/scroll) to the request.
- One request returns up to 100 responses, and up to 20 of them with a body.
- Each body can have up to 2&nbsp;MiB, and all of them together up to 8&nbsp;MiB. A body over a limit comes back as null, with the reason.

The headers are the ones the site sent. They can include tokens, and cookies in set-cookie, so do not publish them.

## Get started

Paste this into your agent. It connects Microlink, then reads the data behind the page:

```text
Set up Microlink from microlink.io/integrations

Then, get the data that https://crates.io/crates/serde loads from its own API, and tell me the latest version and its license
```

- [Connect your agent](/integrations) has the steps for Claude, ChatGPT, Gemini and other MCP clients.
- The [network reference](/docs/api/parameters/network) covers patterns, limits and pages behind a login. Give it to your agent when it writes the pattern.

If your agent writes code, ask it to install the latest [SDK](/docs/sdk/getting-started/overview), where the [network method](/docs/sdk/methods/network) returns the list of responses directly:

```bash
npm install microlink.io@latest
```
