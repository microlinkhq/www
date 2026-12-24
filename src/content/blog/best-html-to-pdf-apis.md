---
title: 'Best HTML to PDF APIs (2026)'
metaTitle: 'Best HTML to PDF APIs in 2026: Prices and Features'
subtitle: 'Five hosted APIs and one self-hosted server, compared on price per 1,000 and features'
description: 'HTML to PDF APIs compared on price per 1,000 billing units, what a unit buys, and features: Microlink, PDFShift, PDFCrowd, ConvertAPI, DocRaptor and Gotenberg.'
authors:
  - joseba
date: '2026-12-03'
---

import { COMPETITOR_PER_THOUSAND, COMPETITOR_PRICE_RANGE, MICROLINK_PER_THOUSAND, MICROLINK_PLAN_NAME, MICROLINK_PLAN_VOLUME, PDFCROWD_CREDITS, PDFSHIFT_CREDITS, PRICES_CHECKED, PriceTable } from 'components/pages/blog/best-html-to-pdf-apis'
import { COMPETITOR_FREE_CONVERSIONS as CONVERTAPI_FREE, COMPETITOR_REGIONS as CONVERTAPI_REGIONS, COMPETITOR_TOOLS as CONVERTAPI_TOOLS } from 'components/pages/convertapi/shared'
import { COMPETITOR_FREE_DOCUMENTS as DOCRAPTOR_FREE } from 'components/pages/docraptor/shared'
import { COMPETITOR_SDKS as PDFCROWD_SDKS, COMPETITOR_SINCE as PDFCROWD_SINCE, COMPETITOR_TRIAL_CREDITS as PDFCROWD_TRIAL } from 'components/pages/pdfcrowd/shared'
import { CHROMIUM_CONCURRENT_CONVERSIONS as GOTENBERG_CHROMIUM_CONVERSIONS } from 'components/pages/gotenberg/shared'
import { COMPETITOR_FREE_CREDITS as PDFSHIFT_FREE } from 'components/pages/pdfshift/shared'
import { FREE_PLAN_REQUESTS_PER_DAY } from 'helpers/free-tier'

We make [Microlink](/pdf), so read this as a vendor's comparison. We did not benchmark speed or output quality for this post. Every price and feature comes from each provider's own pricing page and documentation, checked in {PRICES_CHECKED}, and each competitor links to a page that cites its source.

**TL;DR**

- Microlink costs {MICROLINK_PER_THOUSAND} per 1,000 PDFs on {MICROLINK_PLAN_NAME} if you use all {MICROLINK_PLAN_VOLUME} requests. The other hosted APIs here cost {COMPETITOR_PER_THOUSAND.min} to {COMPETITOR_PER_THOUSAND.max} per 1,000 of their own billing units, on plans of 40,000 to 50,000 units.
- At that smaller volume, three of the four have a lower monthly bill. {MICROLINK_PLAN_NAME} is {COMPETITOR_PRICE_RANGE.microlink} a month, and PDFShift, PDFCrowd and ConvertAPI all charge less for 50,000 units.
- Providers bill different units. Microlink and DocRaptor bill one unit per document. PDFShift and PDFCrowd bill credits by output size, so a heavy PDF costs more than one. ConvertAPI bills per conversion.
- Microlink takes the URL of a web page or of a Word, Excel or PowerPoint file, with cookies or headers for pages behind a login. It does not take raw HTML, and it has no watermarks, encryption, PDF/A, merging or webhooks. PDFShift, PDFCrowd, ConvertAPI, DocRaptor and Gotenberg each cover some of them.
- Microlink fits when your documents live at a URL and you want screenshots, metadata or markdown from the same API key.

## How we compared

We picked four hosted HTML to PDF APIs with plans of 40,000 to 50,000 units a month, plus Gotenberg, an MIT-licensed server you run yourself. For each hosted API we used the plan its comparison page cites. For Microlink we used {MICROLINK_PLAN_NAME}, the smallest plan that covers 50,000 PDFs. It includes {MICROLINK_PLAN_VOLUME} requests, so it is much larger than the others.

- **Price per 1,000.** The monthly price divided by the units the plan includes, times 1,000. It assumes you use the whole plan.
- **Billing units.** A credit, a conversion and a document are not the same thing. The price table shows each provider's own unit, and the next section says what one unit buys.
- **No benchmark.** We did not time renders or compare output. Run your own documents through each provider's free tier or trial, or a local Gotenberg container, before you choose.

## Price

<PriceTable />

The plans range from {COMPETITOR_PRICE_RANGE.min} to {COMPETITOR_PRICE_RANGE.max} a month, against {COMPETITOR_PRICE_RANGE.microlink} for Microlink {MICROLINK_PLAN_NAME}. The rows are sorted by price per 1,000. Gotenberg is not in the table: the software is free and you pay for the servers that run it.

Check what one unit buys before comparing rows:

- **Microlink** bills one request per PDF, whatever it weighs. The same request can also return a screenshot and the page metadata.
- **DocRaptor** bills one document, whatever it weighs.
- **PDFShift** bills one credit for every {PDFSHIFT_CREDITS.mbPerCredit} MB of output, so a {PDFSHIFT_CREDITS.mb} MB report costs {PDFSHIFT_CREDITS.credits} credits.
- **PDFCrowd** bills one credit for every {PDFCROWD_CREDITS.mbPerCredit} MB of output, so a {PDFCROWD_CREDITS.mb} MB PDF costs {PDFCROWD_CREDITS.credits} credits.
- **ConvertAPI** bills per conversion.

## The six options

### Microlink

A URL and `pdf=true` returns a PDF of the page, printed by Chromium after its JavaScript runs. Point the same parameter at a `.docx`, `.xlsx` or `.pptx` URL and you get the document as a PDF, printed through HTML, so it keeps the text but not the original page layout. Paper size, margins, scale, orientation, page ranges, print or screen CSS and header and footer templates with page numbers are parameters. Ads and recognized cookie banners are blocked by default. The PDF comes back as a CDN URL, or as the file itself with `embed=pdf.url`. The free plan gives {FREE_PLAN_REQUESTS_PER_DAY} requests/day, renews daily, no credit card.

Where it falls short: no raw HTML input, no watermarks, no encryption, no PDF/A, no merging, no webhooks, no upload to your own bucket and no file uploads, since it needs a URL it can reach. A very long document can fail to render within the request timeout with an EPDFTOOLARGE error.

### PDFShift

Takes a URL or raw HTML and renders it with Chromium. It has header and footer templates with page numbers, watermarks, encryption, webhooks and uploads to your own S3, Google Cloud Storage or R2 bucket, plus a sandbox mode that returns watermarked PDFs without spending credits. The free plan gives {PDFSHIFT_FREE} credits per month. See [PDFShift alternative](/alternative/pdfshift).

### PDFCrowd

In business since {PDFCROWD_SINCE}, with {PDFCROWD_SDKS} official SDKs, a CLI and Zapier and Make integrations. It takes a URL or raw HTML and has headers and footers, watermarks, passwords and PDF/A. Each plan caps conversions per minute. The trial gives {PDFCROWD_TRIAL} test credits valid for a month. See [PDFCrowd alternative](/alternative/pdfcrowd).

### ConvertAPI

A catalog of {CONVERTAPI_TOOLS} conversion tools. HTML to PDF runs headless Chrome with ad and cookie banner blocking, and other tools convert Word, Excel and PowerPoint, merge, watermark, encrypt, produce PDF/A and run OCR. It accepts uploaded files, runs in {CONVERTAPI_REGIONS} regions and has an MCP server. Signing up gives {CONVERTAPI_FREE} free conversions. See [ConvertAPI alternative](/alternative/convertapi).

### DocRaptor

It renders with Prince, a print engine rather than a browser, with CSS paged media: running headers and footers, page numbers and tables of contents written in CSS. JavaScript is opt-in. It can encrypt its PDFs and produce Excel files, and it lists SOC 2, HIPAA and GDPR compliance. The free plan gives {DOCRAPTOR_FREE} documents per month plus unlimited watermarked test documents. See [DocRaptor alternative](/alternative/docraptor).

### Gotenberg

An MIT-licensed Docker image you run yourself. It bundles Chromium for URLs, HTML and Markdown, LibreOffice for office documents, and tools to merge, split, encrypt, stamp, sign and produce PDF/A. Uploaded files never leave your network. You size and operate the containers: one Chromium handles {GOTENBERG_CHROMIUM_CONVERSIONS} conversions at a time, LibreOffice converts one file at a time, and private IP addresses are reachable unless you turn that off. See [Gotenberg alternative](/alternative/gotenberg).

## How to choose

| If you need | Look at |
|---|---|
| The lowest monthly bill for 50,000 PDFs of {PDFSHIFT_CREDITS.mbPerCredit} MB or less, on the plans in the price table | PDFShift |
| The lowest price per 1,000 PDFs on the plans in the price table, if you use the whole plan | Microlink |
| One unit per PDF, whatever it weighs | Microlink, DocRaptor |
| Word, Excel and PowerPoint to PDF | ConvertAPI, Gotenberg, Microlink (text, not layout) |
| Raw HTML input | PDFShift, PDFCrowd, DocRaptor, Gotenberg, ConvertAPI (as a file) |
| Header and footer templates | Microlink, PDFShift, PDFCrowd, ConvertAPI, Gotenberg, DocRaptor (in CSS) |
| Print typography with CSS paged media | DocRaptor |
| PDF/A | PDFCrowd, ConvertAPI, Gotenberg |
| Merge | ConvertAPI, Gotenberg, PDFCrowd (separate API) |
| Watermarks or encryption | PDFShift, PDFCrowd, ConvertAPI, Gotenberg, DocRaptor (encryption) |
| Webhooks | PDFShift, DocRaptor, Gotenberg |
| Documents that never leave your network | Gotenberg |
| Screenshots plus metadata and markdown from one request | Microlink |

## Try it

Run your own documents through it. Sign up for a [free API key](https://dashboard.microlink.io/signup), or open the [PDF API](/pdf) page and turn a web page or office file URL into a PDF from the browser.
