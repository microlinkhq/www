---
title: 'Best screenshot APIs (2026)'
metaTitle: 'Best Screenshot APIs in 2026: 6 Benchmarked and Compared'
subtitle: 'Six APIs compared on cold capture speed and price per 1,000'
description: 'We benchmarked six screenshot APIs on cold captures and compared price per 1,000: Microlink, ScreenshotAPI, Screenshot Machine, Urlbox, ScreenshotOne, ApiFlash.'
authors:
  - joseba
date: '2026-12-02'
---

import { APIS_TESTED, COMPARED_PLAN_NAMES, COMPETITOR_PRICE_RANGE, FIELD, MEDIAN_RUNNER_UP, MICROLINK_WINS, OTHER_WINNERS, PRICES_CHECKED, PriceTable, SpeedTable } from 'components/pages/blog/best-screenshot-apis'
import { COMPETITOR_FREE_SCREENSHOTS as APIFLASH_FREE } from 'components/pages/apiflash/shared'
import { FREE_CREDITS as SCREENSHOTAPI_FREE } from 'components/pages/screenshotapi/shared'
import { COMPETITOR_FREE_VOLUME as SCREENSHOTMACHINE_FREE } from 'components/pages/screenshotmachine/shared'
import { COMPETITOR_FREE_VOLUME as SCREENSHOTONE_FREE } from 'components/pages/screenshotone/shared'
import { FREE_PLAN_REQUESTS_PER_DAY } from 'helpers/free-tier'

We make [Microlink](/screenshot), so read this as a vendor's comparison. We ran the benchmark ourselves with an [open-source harness](https://github.com/microlinkhq/screenshot-benchmark/tree/f49fd31be13bca306b6550aceed6e4d15e0182bc), and the [raw results](https://github.com/microlinkhq/screenshot-benchmark/tree/f49fd31be13bca306b6550aceed6e4d15e0182bc/runs/2026-03) are public. The harness was published three days after the run and is not byte-identical to the code that produced it: its Urlbox adapter would also have recorded a cached time. Prices come from each provider's website, checked in {PRICES_CHECKED}. Each provider links to a page that cites its source.

**TL;DR**

- Microlink had the lowest average cold capture in our {FIELD.run} run: {FIELD.microlinkAverage}, {FIELD.runnerUp.ratio}× faster than {FIELD.runnerUp.name}, the next fastest on average. It also had the lowest median.
- Providers bill different units: requests, screenshots, credits or renders. The price table normalizes them to 1,000 units.
- Microlink has no webhooks, no upload to your own bucket, no bulk endpoint, no SOC 2 attestation and no team roles. ScreenshotOne, ScreenshotAPI and Urlbox each cover some of them.
- Microlink fits when you want screenshots plus metadata, link previews and remote JavaScript under one API key.

## How we tested

We sent the same {FIELD.urls} URLs to all {APIS_TESTED} APIs, from static pages like example.com to heavy React sites like vercel.com and framer.com. The mix covered full-page captures, several viewport sizes, and both PNG and JPEG. Each API got the same capture, mapped to its closest parameters in the [harness adapters](https://github.com/microlinkhq/screenshot-benchmark/tree/f49fd31be13bca306b6550aceed6e4d15e0182bc/adapters), so options like quality, device scale and ad blocking are not identical across providers.

These are the six APIs the harness ran by default at the time. It also has a ScreenshotLayer adapter, left out of default runs because its free plan allows too little concurrency.

- **No cache.** No timed request could be answered from cache: five APIs were told to bypass it, and ScreenshotOne got a new random cache key on every request. Each time runs from sending the request to the response headers, so the provider's render and capture are included and the image download is not. The raw files also hold a cached-request time for four of the six APIs, which we do not use.
- **In parallel.** All six APIs ran at the same time, each working through the URLs in the same order at its own pace.
- **Ten runs.** We ran the suite 10 times over about two and a half hours on 10 March 2026. We excluded captures that did not return a readable image, then dropped the slowest remaining capture for each API and URL and averaged the rest. That step is ours, applied on top of the raw files. Three ScreenshotAPI captures were excluded that way.
- **Screenshots only.** Microlink ran with `meta=false`. Asking for metadata in the same request adds time we did not measure.
- **Not recorded.** The raw files do not record where the client ran or which plan each API key was on, and distance to each provider affects these times.

The [benchmark page](/benchmarks/screenshot-api) has every per-URL result.

## Speed

<SpeedTable />

Median URL is the middle of the {FIELD.urls} per-URL averages, so one slow URL barely moves it. By that measure Microlink is still first, and {MEDIAN_RUNNER_UP} is second.

Microlink was the fastest on {MICROLINK_WINS} of the {FIELD.urls} URLs, not all of them: {OTHER_WINNERS} were faster there.

## Price

<PriceTable />

For each provider we used the plan its comparison page sets against Microlink, from {COMPETITOR_PRICE_RANGE.min} to {COMPETITOR_PRICE_RANGE.max} a month in dollars. For Microlink we list the smallest plans that cover those volumes: {COMPARED_PLAN_NAMES}, from {COMPETITOR_PRICE_RANGE.microlink} a month. Larger plans usually cost less per unit, but only if you use the volume: at 10,000 captures a month ApiFlash costs less than Microlink, and at 40,000 ScreenshotAPI does. Dollar rows are sorted by price per 1,000. Screenshot Machine prices in euros, so its row comes last.

Check what one unit buys before comparing rows:

- **Microlink** bills one request per call. One request can return the screenshot plus page metadata.
- **ScreenshotOne, ApiFlash and Screenshot Machine** bill screenshots.
- **ScreenshotAPI** bills credits, and some options cost more than one credit per capture.
- **Urlbox** bills renders.

## The six APIs

### Microlink

Ads, trackers and the [cookie banners it recognizes](/blog/microlink-adblock-now-handles-cookie-banners) are removed by default, with no extra option. The same API key also returns metadata, link previews, PDF, markdown and the result of remote JavaScript. The free plan gives {FREE_PLAN_REQUESTS_PER_DAY} requests per day with no credit card.

You can get the image in one request. Add `embed=screenshot.url` and the API URL answers with the image itself, so it works directly in an `<img>` tag or an `og:image` (see [delivery and embedding](/docs/guides/screenshot/embedding)):

```html
<img alt="Screenshot of github.com/microlinkhq" src="https://api.microlink.io?url=https://github.com/microlinkhq&screenshot&meta=false&embed=screenshot.url" />
```

Where it falls short: one URL per request with no bulk endpoint, no webhooks, no upload to your own storage bucket, no SOC 2 attestation, no team roles, no built-in LLM analysis of the capture, no scrolling video, no GPU rendering, and no SVG or animated GIF output.

### ScreenshotAPI

The second-lowest average in our run. Credit-based plans with bulk jobs from JSON or CSV, scheduled captures, scrolling video, uploads to your own S3, GCS, Azure or Wasabi bucket, and official Zapier, Make and n8n guides. The free plan gives {SCREENSHOTAPI_FREE} credits per month. See [ScreenshotAPI alternative](/alternative/screenshotapi).

### Screenshot Machine

Priced in euros. Repeat captures served from its 14-day cache are not billed, and the Pro plan includes a 99.99% uptime SLA. It covers screenshots and PDF, without metadata or custom JavaScript injection. The free plan gives {SCREENSHOTMACHINE_FREE} screenshots per month. See [Screenshot Machine alternative](/alternative/screenshotmachine).

### Urlbox

Billed per render, with no free plan (paid plans start with a 7-day trial), and SOC 2 Type II attested. It returns screenshots, PDF, metadata and markdown, and offers render links you can use as image URLs, SVG output, a bulk tool called CaptureDeck, and saving renders to your own S3 bucket. Scrolling video and GPU rendering start on its Ultra plan. See [Urlbox alternative](/alternative/urlbox).

### ScreenshotOne

Billed per screenshot. It returns page metadata with the capture, and offers bulk screenshots, animated GIF output, S3 upload and webhooks. Its Growth plan adds video output and IP location selection, and its Scale plan adds GPU rendering. The free plan gives {SCREENSHOTONE_FREE} screenshots per month. See [ScreenshotOne alternative](/alternative/screenshotone).

### ApiFlash

The lowest monthly price in the table, billed per screenshot, with PNG, JPEG and WebP output and export to S3. It had the highest average in our run, much of it from one slow URL. The free plan gives {APIFLASH_FREE} screenshots per month. See [ApiFlash alternative](/alternative/apiflash).

## How to choose

| If you need | Look at |
|---|---|
| The lowest average cold capture | Microlink |
| Link previews from the same API as the screenshot | Microlink |
| SOC 2 Type II | Urlbox |
| Uploads to your own bucket | ScreenshotOne, ScreenshotAPI, Urlbox, ApiFlash |
| Bulk captures | ScreenshotAPI, ScreenshotOne, Urlbox |
| Scrolling video | ScreenshotAPI, Urlbox (Ultra+) |
| Metadata with the capture | Microlink, ScreenshotOne, Urlbox |
| Built-in scheduled captures | ScreenshotAPI |
| Repeat captures that are not billed | Screenshot Machine |

## Try it

Run the same test on your own URLs. Sign up for a [free API key](https://dashboard.microlink.io/signup), or open the [Screenshot API](/screenshot) page and capture any URL from the browser.
