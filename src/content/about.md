---
title: 'Our history'
description: Discover the story behind Microlink, from its Open Source roots with metascraper to building a world-class browser automation API for developers.
---

import { Since } from 'components/markdown/Since'
import { Image } from 'components/markdown/Image'
import { Signature } from 'components/icons/Signature'
import { Container } from 'helpers/hoc/with-container'

<Image src='/images/microlink.jpeg' hoverSrc='/images/microlink-eyes.jpeg' width={500} />

Microlink is created by [Kiko](https://kikobeats.com) as a side project in 2017 (<Since from='2018' /> years ago).

It started as a project for getting unified metadata from any URL. The project [metascraper](https://github.com/microlinkhq/metascraper) was born.

We started to dig deeper and in order to get specific data from the HTML content behind any URL, it's necessary to have an accurate HTML markup. So we built [browserless](https://github.com/browserless/browserless), a browser automation library on top of puppeteer.

Getting unified metadata is great, but it's not enough. We needed to get specific data from the HTML content behind any URL. So we built [MQL](https://github.com/microlinkhq/mql), a client library to get easy to define data rules — today the [extract](/docs/sdk/methods/extract) method of the SDK.

All of this is running when you use [Microlink API](/docs/api/getting-started/overview), a service to automate any browser action.

In January 2026, [Joseba](https://x.com/josebaseba) joined the team.

Kiko and Joseba have known each other since 2012 — two friends who spent years following each other's work from a distance.

In 2014, Joseba co-founded an ed-tech company where he served as CTO for a decade, eventually selling it in 2024. When the earn-out period ended, the decision to join Microlink was a no-brainer: a chance to build something meaningful again, alongside someone he trusted.

Today, Kiko leads as CTO and Joseba as CPO. Both are here for the same reason — to take Microlink as far as it can go.

Along the way, Microlink got [listed in directories, API catalogs and roundups](/featured), from Product Hunt to public-apis on GitHub.

<Container css={{ pt: 3, display: 'flex', justifyContent: 'center' }}>
  <Signature width={200} />
</Container>

## What we pursue

How we build it, day to day, is in our [manifesto](/manifesto).

### Open source first

Microlink was born from open source — and we still build in public. Our libraries like metascraper, browserless, and MQL are all open, because shared knowledge drives better technology.

### The web is the platform

We don't reinvent the web — we embrace it. Everything we build starts from web standards: HTML, HTTP, browsers. If it works on the web, it works with Microlink.

### APIs as interfaces

Every capability should be accessible through a clear, predictable API. It’s how we turn complex browser automation into something anyone can use — simple, composable, and fast.

### Documentation is the product

A great API is only as good as its documentation. We treat docs as part of the product, not an afterthought — they should be readable, discoverable, and always in sync with the experience you get when you build with Microlink.

## Get started

Check out our [API documentation](/docs/api/getting-started/overview) to get started, explore our [use cases](/use-cases), or [join our community](/community) to connect with other developers.

Have questions? We would love to hear from you at [hello@microlink.io](mailto:hello@microlink.io).
