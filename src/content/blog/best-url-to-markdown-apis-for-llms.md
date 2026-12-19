---
title: 'Best URL to Markdown APIs for LLMs (2026)'
metaTitle: 'Best URL to Markdown APIs for LLMs in 2026, Compared'
subtitle: 'Five hosted APIs and one open-source crawler, compared on price, free plans and features'
description: 'Web page to Markdown APIs for LLMs, compared on price, free plans and features: Microlink, Firecrawl, Context.dev, Jina Reader, Cloudflare and Crawl4AI.'
authors:
  - kiko
date: '2026-12-19'
---

import { PER_THOUSAND, PRICES_CHECKED, PriceTable, SAME_VOLUME } from 'components/pages/blog/best-url-to-markdown-apis-for-llms'
import { BROWSER_HOUR_PRICE, FREE_BROWSER_MINUTES_PER_DAY, INCLUDED_BROWSER_HOURS, WORKERS_PAID_PRICE } from 'components/pages/cloudflare/shared'
import { FREE_CREDITS_LABEL as CONTEXT_DEV_FREE } from 'components/pages/context-dev/shared'
import { FREE_CREDITS_LABEL as FIRECRAWL_FREE } from 'components/pages/firecrawl/shared'
import { FREE_PLAN_REQUESTS_PER_DAY } from 'helpers/free-tier'

We make [Microlink](/markdown), so read this as a vendor's comparison. We did not benchmark speed or output quality for this post, and we found no independent test that covers all six. Every price and feature comes from each provider's own pricing page, documentation or repository, checked in {PRICES_CHECKED}.

**TL;DR**

- **To crawl whole sites**, look at Firecrawl, Context.dev, Cloudflare or Crawl4AI. Microlink and Jina Reader convert one URL per call.
- **To convert pages you already have the URLs for**, Microlink bills one request per page, and that request can also return metadata and a screenshot.
- **The lowest price per 1,000 pages** in the table below is Context.dev Pro at {PER_THOUSAND.contextdevPro}, then Firecrawl Standard at {PER_THOUSAND.firecrawl} and Microlink Pro at {PER_THOUSAND.microlink}. Those two plans are for 100,000 pages a month.
- **The lowest monthly bill at {SAME_VOLUME.pages} pages** is Microlink at {SAME_VOLUME.microlink}, against {SAME_VOLUME.contextdev} on Context.dev and {SAME_VOLUME.firecrawl} on Firecrawl.
- **To run it yourself for free**, Crawl4AI is Apache-2.0 and runs from Python or Docker.

## How we compared

We picked the hosted APIs that take a URL and return Markdown, plus Crawl4AI, an open-source crawler you can run yourself.

- **Price.** The monthly price divided by the pages the plan covers, times 1,000. It assumes plain Markdown and that you use the whole plan.
- **Billing units.** A request, a credit, a token and a browser hour are not the same thing. Only the providers that charge a fixed amount per page are in the price table.
- **No benchmark.** Vendors publish their own numbers, on their own pages. Run the pages you plan to index through each free plan before you choose.

## Price

<PriceTable />

A plain Markdown page costs one unit in every row. Extras change that:

- **Microlink** bills one request per page, whatever it returns. A failed request counts too. Cache hits are free.
- **Firecrawl** adds 4 credits per page for its JSON, question and highlights formats, and 1 credit per PDF page. Pages blocked with a 401, 403 or 429 cost nothing. See its [billing docs](https://docs.firecrawl.dev/billing).
- **Context.dev** adds 4 credits when JSON extraction succeeds and 1 for browser actions, highlights or each scanned PDF page. Most failed requests are free, but a 404 is billed. See its [pricing](https://www.context.dev/pricing).

Two hosted APIs bill something other than pages:

- **Jina Reader** bills the tokens in the response, so a long page costs more than a short one.
- **Cloudflare** bills browser time: {INCLUDED_BROWSER_HOURS} hours a month on the ${WORKERS_PAID_PRICE} Workers Paid plan, then ${BROWSER_HOUR_PRICE} per hour. The cost per page depends on how long your pages take to load.

## Free plans

| API | Free plan |
|---|---|
| Microlink | {FREE_PLAN_REQUESTS_PER_DAY} requests/day, renews daily, no credit card |
| Firecrawl | {FIRECRAWL_FREE} credits a month, no credit card |
| Context.dev | {CONTEXT_DEV_FREE} credits a month, no credit card |
| Jina Reader | 20 requests a minute without a key, and 10 million tokens with a new key |
| Cloudflare | {FREE_BROWSER_MINUTES_PER_DAY} minutes of browser time a day |
| Crawl4AI | Free to run yourself |

Firecrawl and Context.dev both give more free pages a month than Microlink.

## The six options

### Microlink

Add `markdown=true` to a request and the page comes back as Markdown, after its JavaScript runs. The same parameter works on a PDF or a `.docx`, `.xlsx` or `.pptx` URL, and a YouTube URL returns the transcript. Ads and recognized cookie banners are blocked by default. `selector` and `exclude` choose which part of the page to convert, and `chunk` splits the result for embeddings with a token count for each chunk. The free plan gives {FREE_PLAN_REQUESTS_PER_DAY} requests/day, renews daily, no credit card.

Where it falls short: it converts the whole page by default, so a site with a large menu or footer needs a `selector` such as `main`. It does not crawl, and it takes a URL, not raw HTML or an uploaded file. The [URL to Markdown guide](/docs/guides/content-conversion/url-to-markdown) covers the options.

### Firecrawl

It keeps only the main content of a page by default. Besides single pages, it crawls sites, maps their URLs, searches the web and extracts JSON with a prompt or a schema. It reads PDFs, including scanned ones, plus Word and Excel files, and accepts file uploads. You can also self-host the server, which is AGPL-3.0. Below the Scale plan, unused credits do not roll over. See [Firecrawl alternative](/alternative/firecrawl).

### Context.dev

It returns Markdown, HTML, a screenshot and JSON from one scrape call, with a `mainContentOnly` option. If a page publishes its own Markdown version, it can return that one. It also crawls, runs batches of up to 100,000 URLs, searches the web, and sells company and brand data. JavaScript rendering and proxies are included in the base price. It is a hosted product. See [Context.dev alternative](/alternative/context-dev).

### Jina Reader

The quickest to try: put `https://r.jina.ai/` in front of any URL, with no key. It reads web pages, PDFs and Office files, and describes images with a vision model. `x-target-selector` limits the output to one part of the page. An optional OCR model reads scanned pages at 40 times the tokens. A separate endpoint searches the web and needs a key. The repository has a Docker image for running it yourself. See [Jina Reader alternative](/alternative/jina-reader).

### Cloudflare Browser Run

The [`/markdown` endpoint](https://developers.cloudflare.com/browser-run/quick-actions/markdown-endpoint/) takes a URL or raw HTML. It fits best if you already run Workers, where you can call it without an API token. Other endpoints crawl a site, extract JSON with AI, or return several formats at once. Pages built with JavaScript can come back empty unless you set `waitUntil`, as its docs explain. See [Cloudflare alternative](/alternative/cloudflare).

### Crawl4AI

An [open-source crawler](https://github.com/unclecode/crawl4ai) with an Apache-2.0 license. You run it from Python, the command line or a Docker server. It produces Markdown with headings, tables and code, and crawls whole sites. You run the browsers, and you bring your own proxies for sites that block bots. There is also a hosted version, Crawl4AI Cloud, with 1,000 free credits a month and plans from $10.

## How to choose

| If you need | Look at |
|---|---|
| A whole site, not a list of URLs | Firecrawl, Context.dev, Cloudflare, Crawl4AI |
| The lowest price per page at 100,000 pages a month | Context.dev, Firecrawl |
| The lowest bill at {SAME_VOLUME.pages} pages a month | Microlink |
| One fixed price per page, whatever it returns | Microlink |
| Only the main content, with no setup | Firecrawl, Jina Reader |
| Scanned PDFs | Firecrawl, Context.dev, Jina Reader |
| PDF and Word files by URL | Microlink, Firecrawl, Context.dev, Jina Reader |
| Chunks with token counts for embeddings | Microlink |
| Markdown, metadata and a screenshot from one request | Microlink, Firecrawl, Context.dev |
| Web search from the same provider | Microlink, Firecrawl, Context.dev, Jina Reader, Crawl4AI Cloud |
| To run it on your own servers | Crawl4AI, Firecrawl, Jina Reader |
| A quick test with no signup | Jina Reader, Microlink |

## Try it

Turn a page into Markdown from your terminal, with no key:

```bash
curl -L https://markdown.microlink.io/https://example.com
```

To run your own pages through it, sign up for a [free API key](https://dashboard.microlink.io/signup) or open the [Markdown API](/markdown) page.
