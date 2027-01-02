---
title: Error codes
description: 'Troubleshoot Microlink API error codes including EAUTH, ERATE, and EBRWSRTIMEOUT. Find solutions for authentication issues, rate limits, timeouts, and parameters that need an API key.'
---

import MaxTtlTable from 'content/fragments/max-ttl-table.md'
import { PAID_CONCURRENCY } from 'helpers/pro-plans'
import {
  FREE_PLAN_REQUEST_TIMEOUT_SECONDS,
  PAID_PLAN_REQUEST_TIMEOUTS,
  LONGER_TIMEOUT_PLAN,
  MAX_PLAN_REQUEST_TIMEOUT_SECONDS,
  DETACHED_RESULT_HOURS
} from 'helpers/plan-timeouts'
import { Type } from 'components/markdown/Type'

import Badge from 'components/elements/Badge/Badge'
import ProBadge from 'components/patterns/ProBadge/ProBadge'

A request fails when its [status](/docs/api/basics/format#status) is <Type children="'fail'"/>.

When this happens, the response payload includes some useful information in order to determine the root cause of the problem:

- `code`: The error code that represents the final request state.
- `message`: A brief explanation about why the error happened.
- `data`: When present, the details of the error, keyed by the parameter it is about.
- `more`: A link pointing this documentation.
- `report`: When present, a link for reporting the problem directly to us.

A response from the API carries its request id in the `x-request-id` header; send it to us to make the request possible to reproduce.

If you are experience any of these errors are you not sure how to proceed, please feel free to [reach us](mailto:hello@microlink.io).

## EANIMATEDSCREENSHOT

**Message**

The animated screenshot did not finish within the {FREE_PLAN_REQUEST_TIMEOUT_SECONDS} seconds of the free plan limit. Paid plans run up to {MAX_PLAN_REQUEST_TIMEOUT_SECONDS} seconds: upgrade to a <ProBadge/> plan.

**Solution**

The [animated screenshot](/docs/api/parameters/screenshot/animated) draws every frame, so a page that is slow to draw can take longer than {FREE_PLAN_REQUEST_TIMEOUT_SECONDS} seconds.

A paid plan from {LONGER_TIMEOUT_PLAN.name} up gives the request more time, up to {MAX_PLAN_REQUEST_TIMEOUT_SECONDS} seconds. Smaller paid plans have the same {FREE_PLAN_REQUEST_TIMEOUT_SECONDS} seconds as the free plan. A very slow page can need even longer. You can also set a shorter `duration` or a lower `fps`, so there are fewer frames to draw.

## EAUTH

**Message**

Invalid API key. Make sure you are attaching your API key as `x-api-key` header.

**Solution**

Ensure to [authenticate](/docs/api/basics/authentication/) your requests providing an API key attached as `x-api-key`.

## ECACHEKEY

**Message**

You need a <ProBadge/> plan for using [cacheKey](/docs/api/parameters/cacheKey) query parameter.

**Solution**

Send the request with an [API key](/docs/api/basics/authentication). The free one works.

## EBRWSRFAILED

**Message**

The browser could not complete the request for `<url>`. Send it again.

**Solution**

The browser was lost or failed while working on the target [url](/docs/api/parameters/url). The request fails with HTTP status `500`, and it is not a timeout: a longer [timeout](/docs/api/parameters/timeout) does not prevent it.

Send the same request again. If it keeps happening, use the `report` link of the response to send us the request.

A [function](/docs/api/parameters/function) whose own code hits a protocol error, or loses its page, does not end in this error: the request answers `200` with a [failed function result](/docs/guides/function/troubleshooting#page-errors).

## EBRWSRTIMEOUT

**Message**

The URL `<url>` did not finish after `<N>`s.

**Solution**

When the target [url](/docs/api/parameters/url) reached the [timeout](/docs/api/parameters/timeout) associated with the request lifecycle, this error is thrown.

In order to avoid this error, the request should be resolved before timeout. The maximum is {FREE_PLAN_REQUEST_TIMEOUT_SECONDS} seconds on the free plan, {PAID_PLAN_REQUEST_TIMEOUTS}. On a paid plan, a `timeout` above your plan's maximum is refused with an error that names it and, when a bigger plan allows more, links to the [upgrade page](https://dashboard.microlink.io/subscriptions). See [plan limits](/docs/api/parameters/timeout#plan-limits).

## ECONCURRENCY

**Message**

Too many concurrent requests (limit: N). Wait for one to finish or upgrade your plan at https://dashboard.microlink.io/subscriptions for more.

`N` is the limit of the key or IP address that was refused. The response carries a `Retry-After: 1` header.

**Solution**

Without an API key, each IP address runs up to 2 requests at the same time. With the free key, up to 2 copies of the same function run at once per URL. The free API key answers with the same code when it goes over its limit, and so does a paid key: paid plans run {PAID_CONCURRENCY}. Wait a second and retry, or upgrade to a bigger [plan](/pricing). See [rate limit](/docs/api/basics/rate-limit/).

## ECRAWLFAILED

**Message**

The crawl ended before this page had a result

**Solution**

It is the `error` of a page in the answer of a [crawl](/docs/api/parameters/crawl#when-a-crawl-stops) that stopped early. `stopped` says why: `time` when it ran for 24 hours, or `error` when it could not go on. Send a normal request with the `url` of the page, or start another crawl with a lower [limit](/docs/api/parameters/crawl#limit).

## ECRAWLNOTFOUND

**Message**

There is no crawl to read: it never started or is not kept anymore. Send the request without `crawl.cursor` and `crawl.start` to start it.

**Solution**

A [crawl](/docs/api/parameters/crawl) call with a [cursor](/docs/api/parameters/crawl#cursor), or with [start](/docs/api/parameters/crawl#start) set to `false`, only reads a crawl that exists. A cursor of a crawl that expired gets this error too, even when the same crawl ran again. Check that the other parameters are the ones that started it, or start it again without those two. A new crawl requests every page again.

## ECRAWLQUEUE

**Message**

The request could not be queued. Send it again.

**Solution**

A [crawl](/docs/api/parameters/crawl) could not be started or read. This is not a final answer: send the same request again after the seconds in the `Retry-After` header.

## EDETACHFAILED

**Message**

The request did not finish after several attempts.

**Solution**

A [detached](/docs/api/parameters/detach) request was started several times and never finished, so the API stopped trying. The same request answers with this error for {DETACHED_RESULT_HOURS} hours. Send it again with a different [timeout](/docs/api/parameters/timeout), or a new [cacheKey](/docs/api/parameters/cacheKey) on pro, to queue a new one, and [contact us](mailto:hello@microlink.io) with the URL if it keeps happening.

## EDETACHQUEUE

**Message**

The request could not be queued. Send it again.

**Solution**

A [detached](/docs/api/parameters/detach) request could not be added to the queue, so nothing was started. This is not a final answer: send the same request again after the seconds in the `Retry-After` header.

## EDOWNLOAD

**Message**

The target URL is a download the browser cannot show, so it has no screenshot or PDF.

**Solution**

The [url](/docs/api/parameters/url) answers with a file the browser downloads instead of showing, such as a ZIP archive or anything served with a `content-disposition: attachment` header. A video, audio or image download is shown in a page and captured: a [screenshot](/docs/api/parameters/screenshot) shows the first frame of a video, an [animated](/docs/api/parameters/screenshot/animated) one plays it and a [pdf](/docs/api/parameters/pdf) prints it. Any other file, or media the browser cannot decode, answers this error, which names the file type and is never cached.

Point the request at the page that shows the file instead of the file itself.

## EFATAL

**Message**

Resolved the target URL failed. Make sure your URL is valid and it has HTML content.

**Solution**

This is the generic error used when it wasn't possible to determine the root cause of the problem.

If you are experimenting with this error, please [contact us](mailto:hello@microlink.io), reporting the request `id` to make it possible to reproduce the original request.

## EFILENAME

**Message**

You need a <ProBadge/> plan for using [filename](/docs/api/parameters/filename) query parameter.

**Solution**

Send the request with an [API key](/docs/api/basics/authentication). The free one works.

## EFUNCTION

**Message**

You need an API key for using `function` query parameter. The free one works: https://dashboard.microlink.io/signup

**Solution**

Send the request with an [API key](/docs/api/basics/authentication) to [pro.microlink.io](/docs/api/basics/endpoint). The [free one](https://dashboard.microlink.io/signup) works, with no card.

## EEVALUATE

**Message**

You need an API key for using `data.<name>.evaluate` query parameter. The free one works: https://dashboard.microlink.io/signup

**Solution**

Send the request with an [API key](/docs/api/basics/authentication) to [pro.microlink.io](/docs/api/basics/endpoint). The [free one](https://dashboard.microlink.io/signup) works, with no card.

## ETYPE

**Message**

You need an API key for using `data.<name>.type` query parameter. The free one works: https://dashboard.microlink.io/signup

**Solution**

Only [a function as the type](/docs/api/parameters/data#your-own-function) of a [data](/docs/api/parameters/data) rule needs a key. The named types, such as `number` or `date`, work without one.

Send the request with an [API key](/docs/api/basics/authentication) to [pro.microlink.io](/docs/api/basics/endpoint). The [free one](https://dashboard.microlink.io/signup) works, with no card.

## EDEDUPE

**Message**

You need an API key for using `data.<name>.type.1.dedupe` query parameter. The free one works: https://dashboard.microlink.io/signup

**Solution**

Send the request with an [API key](/docs/api/basics/authentication) to [pro.microlink.io](/docs/api/basics/endpoint). The [free one](https://dashboard.microlink.io/signup) works, with no card. See [images without duplicates](/docs/api/parameters/data#images-without-duplicates) for what the option returns.

## ESCRIPTS

**Message**

You need an API key for using `scripts` query parameter. The free one works: https://dashboard.microlink.io/signup

**Solution**

Send the request with an [API key](/docs/api/basics/authentication) to [pro.microlink.io](/docs/api/basics/endpoint). The [free one](https://dashboard.microlink.io/signup) works, with no card. The same applies to `scripts` nested in `screenshot`, `pdf` and the other options.

## EMODULES

**Message**

You need an API key for using `modules` query parameter. The free one works: https://dashboard.microlink.io/signup

**Solution**

Send the request with an [API key](/docs/api/basics/authentication) to [pro.microlink.io](/docs/api/basics/endpoint). The [free one](https://dashboard.microlink.io/signup) works, with no card.

## ENETWORK

**Message**

You need an API key for using `network` query parameter. The free one works: https://dashboard.microlink.io/signup

**Solution**

Send the request with an [API key](/docs/api/basics/authentication) to [pro.microlink.io](/docs/api/basics/endpoint). The [free one](https://dashboard.microlink.io/signup) works, with no card. See [network](/docs/api/parameters/network) for what the parameter returns.

## EFATALCLIENT

**Message**

(no message)

**Solution**

There is a network problem trying to reach the API [endpoint](/docs/api/basics/endpoint).

If you are experimenting with this error, please [contact us](mailto:hello@microlink.io).

## EFORBIDDENURL

**Message**

The URL is being resolved into an IP address whose range is not allowed.

**Solution**

The service will only resolve URLs that point to unicast IP addresses. The same applies to the host of [proxy.url](/docs/api/parameters/proxy/url).

## EGOOGLELINK

**Message**

Google is holding `https://www.google.com/goto?url=…` for 34s before it redirects. Retry after that.

The Google link `https://www.google.com/goto?url=…` could not be resolved to its destination.

**Solution**

The target [url](/docs/api/parameters/url) is a [Google result link](/blog/google-goto-urls-explained) (`https://www.google.com/goto?url=…`). Microlink asks Google where it goes before doing anything else, and Google sometimes holds the link: it asks to come back after a wait. The wait grows the more links are opened, from a few seconds to over a minute.

When the wait doesn't fit in the request, it fails with HTTP status `503`. The response carries a `Retry-After` header in seconds, at most 120. Microlink keeps the link's place in Google's queue, so a request after `Retry-After` doesn't start the wait again and usually answers with the destination. [microlink.io](https://www.npmjs.com/package/microlink.io) already waits for `Retry-After` and retries:

```js
import createClient from 'microlink.io'

const microlink = createClient({ apiKey: process.env.MICROLINK_API_KEY })

const data = await microlink.metadata('https://www.google.com/goto?url=CAES…')
console.log(data.url) // the destination
```

If you set a lower [timeout](/docs/api/parameters/timeout), leaving it out gives Microlink more time to find the destination within the same request, although it can't shorten Google's wait.

When neither Google nor Microlink finds a destination and Google gives no wait, the request fails with HTTP status `500` instead, with a `report` link to send us the request.

To skip Google result links entirely, get the results from [Microlink search](/docs/guides/search): every result it returns points to the real page.

## EHEADERS

**Message**

You need a <ProBadge/> plan for using [headers](/docs/api/parameters/headers) query parameters.

**Solution**

Send the request with an [API key](/docs/api/basics/authentication). The free one works.

## EHTMLNESTED

**Message**

The document is too deeply nested, or leaves too many tags unclosed, to read as HTML.

**Solution**

The target breaks one of two limits. Its tags are nested more than 512 levels deep, or it leaves formatting tags such as `<b>` or `<font>` unclosed and HTML parsing copies them into each element that follows, past 2 MiB of copied markup. XML and other documents whose tags do not close the way HTML expects are the usual cause.

If the target is not HTML, request the file directly, or pass a page that is HTML. If it is an HTML page you control, close its tags, and nest them at most 512 levels deep.

## EIMAGESIZE

**Message**

The capture would be larger than its image format can hold, or larger than image processing can hold.

**Solution**

A WebP image holds at most 16,383 pixels a side, and a JPEG at most 65,535. The JPEG limit is 65,500 when Microlink processes the capture before returning it, which includes a request with [overlay](/docs/api/parameters/screenshot/overlay), or without [fullPage](/docs/api/parameters/screenshot/fullPage) under the default [waitUntil](/docs/api/parameters/waitUntil) `auto`.

The [screenshot](/docs/api/parameters/screenshot) asked for with [type](/docs/api/parameters/screenshot/type) `webp` or `jpeg` would be taller or wider than that, which happens with a [fullPage](/docs/api/parameters/screenshot/fullPage) capture of a long page, or with a wide [viewport](/docs/api/parameters/viewport), [clip](/docs/api/parameters/screenshot/clip) or [element](/docs/api/parameters/screenshot/element).

Without `overlay`, use `png`, which has no side limit. For a WebP, `jpeg` also works when both sides are at most 65,500 pixels. With `overlay` or `screenshot.overlay`, use `png` and drop the overlay: it is drawn on a canvas larger than the capture, and a canvas over 32,767 pixels a side fails in any type, unless `overlay.background` is an image and there is no `overlay.browser`. Or capture a smaller area: a lower [deviceScaleFactor](/docs/api/parameters/viewport), a narrower `viewport`, a smaller `clip` or `element`, or no `fullPage`.

There is also a limit of 268,402,689 pixels in total, whatever the `type`. It applies to the overlay canvas unless `overlay.background` is an image and there is no `overlay.browser`, in which case it applies to the capture. It also applies to the capture Microlink checks for a blank page under the default `waitUntil` `auto`, so a [pdf](/docs/api/parameters/pdf) or [brand](/docs/api/parameters/brand) request with a very large `viewport` can fail with this error too. For the overlay, drop `overlay` or capture a smaller area. For the blank page check, use a lower `deviceScaleFactor` or a smaller `viewport`, `clip` or `element`.

## EINVALURL

**Message**

The target URL is considered not valid.

**Solution**

Ensure the [url](/docs/api/parameters/url) provided has protocol, hostname and follows [WHATWG URL](https://nodejs.org/api/url.html#url_the_whatwg_url_api) standard. An [email address](/docs/api/parameters/url#email-addresses) is the exception: it is read as the URL of its domain, as long as it is the whole value.

## EINVALPROXY

**Message**

The proxy URL is considered not valid.

**Solution**

Ensure the [proxy.url](/docs/api/parameters/proxy/url) provided can be parsed as [WHATWG URL](https://nodejs.org/api/url.html#url_the_whatwg_url_api).

## EINVALURLCLIENT

**Message**

The target URL is considered not valid.

**Solution**

Ensure the [url](/docs/api/parameters/url) provided has protocol, hostname and follows [WHATWG URL](https://nodejs.org/api/url.html#url_the_whatwg_url_api) standard.

## EINVALTTL

**Message**

The `ttl` value is invalid.

**Solution**

The [ttl](/docs/api/parameters/ttl) value should be at least <Type children="'1m'"/> and at most your plan's maximum:

<MaxTtlTable />

A longer `ttl`, or a `ttl` plus `staleTtl` over that maximum, is refused with an error that names your maximum and, when a bigger plan allows more, links to the [upgrade page](https://dashboard.microlink.io/subscriptions).

## EINVALEVAL

**Message**

The `function` evaluation failed.

**Solution**

The [function](/docs/api/parameters/function) code was executed but failed during evaluation. This typically means your function threw an error or encountered a runtime exception. Check your function code for:

- JavaScript runtime errors
- Undefined variables or functions
- Incorrect operations on the page data

## EINVALFUNCTION

**Message**

The `function` code has a syntax error, or is not a valid `br`/`gz`/`lz` payload.

**Solution**

The [function](/docs/api/parameters/function) parameter could not be read. Ensure your function:

- Has valid JavaScript syntax
- Uses proper function formatting (arrow function or regular function)
- Doesn't contain syntax errors like missing brackets or semicolons

When the code is sent compressed (`br#`, `gz#` or `lz#`), the payload also has to survive the URL intact: a truncated or re-encoded one cannot be decompressed. The `message` says which of the two happened.

## EINVALDATA

**Message**

The `data.<field>` has an invalid value (`<value>`). rule must be an object (or array of objects) with extraction options.

Example:

The `data.innerHTML` has an invalid value (empty). rule must be an object (or array of objects) with extraction options.

**Solution**

Use object rules for [data](/docs/api/parameters/data) extraction instead of primitive values.

Valid:

- `data.title.selector=h1`
- `data.price.selector=.price&data.price.attr=text`
- `data.links.selectorAll=a&data.links.attr=href`

Invalid:

- `data.innerHTML=`
- `data.foo=html`
- `data.bar=false`

## EINVALQUERY

**Message**

The `<name>` query parameter is not allowed.

Example:

The `pdf.scale` query parameter must be between 0.1 and 2.

**Solution**

A query parameter was rejected. Drop it, or pass a value the API accepts.

Unknown [proxy.location](/docs/api/parameters/proxy/location) country codes are also rejected, and so is `proxy.location` on a target [url](/docs/api/parameters/url) with a port other than 80 or 443.

A [pdf.headerTemplate](/docs/api/parameters/pdf/headerTemplate) or [pdf.footerTemplate](/docs/api/parameters/pdf/footerTemplate) that Chromium cannot print, such as one with a `<link rel="stylesheet">` tag, is also rejected. Put its CSS in a `<style>` tag.

[brand](/docs/api/parameters/brand) is rejected when it reads its colors, typography, layout or components with [prerender](/docs/api/parameters/prerender) set to `false`, when it is not `true`, `false` or an object, and when a group is not `true` or `false` or does not exist. A brand that reads only the logo accepts `prerender=false`.

A search is rejected when it cannot use one of its [date or site filters](/docs/guides/search/filters#errors).

[sitemap](/docs/api/parameters/sitemap) is rejected when it gets an option or a value it does not take, such as a `limit` over 50,000, a pattern that does not start with `/`, or a `cursor` of another site. See [every case](/docs/api/parameters/sitemap#rejected-requests).

[crawl](/docs/api/parameters/crawl) is rejected without a `limit`, and when it is combined with [force](/docs/api/parameters/force), [embed](/docs/api/parameters/embed) or [sitemap](/docs/api/parameters/sitemap). See [every case](/docs/api/parameters/crawl#rejected-requests).

[detach](/docs/api/parameters/detach) is rejected when combined with [force](/docs/api/parameters/force), when the URL and request headers are too large to queue, or on an endpoint that does not support it.

## EINVALSTTL

**Message**

The `staleTtl` value is invalid.

**Solution**

The [staleTtl](/docs/api/parameters/staleTtl) value should be a value less than the current [ttl](/docs/api/parameters/ttl) provided.

## EINVALOVERLAYBG

**Message**

The background `<value>` is not valid. Use a hex, rgb, hsl or named color, an image URL or a single `linear-gradient` with at least two colors and percentage stops.

**Solution**

Send one of the values that [overlay.background](/docs/api/parameters/screenshot/overlay) accepts. Common issues include:

- A `radial-gradient`, `conic-gradient` or repeating gradient
- A gradient with a single color (e.g., `linear-gradient(90deg, red)` instead of `linear-gradient(90deg, red, blue)`)
- A nonzero color stop position that is not a percentage (e.g., `10px`). Positions are optional, so `linear-gradient(red, blue)` works
- An `oklch()` or `hwb()` color
- Percentage `rgb()` channels, a percentage or slash alpha, or a hue with a unit (e.g., `hsl(120deg, 100%, 50%)`)
- A `data:` URI instead of an `http` or `https` image URL

## EINTEGRATION

**Message**

You need a <ProBadge/> plan for using integrations.

**Solution**

The [url](/docs/api/parameters/url) provided targets a service the API resolves through a dedicated integration rather than a normal fetch.

Send the request with an [API key](/docs/api/basics/authentication). The free one works.

## ELOST

**Message**

The answer of this page was lost. It was not requested again because that could count it twice.

**Solution**

It is the `error` of a page in the answer of a [crawl](/docs/api/parameters/crawl#failed-pages). The page was requested, but its result could not be saved. Send a normal request with the `url` of that page to get it.

## EMAXREDIRECTS

**Message**

The target URL reached the maximum number of redirect after 10 times.

**Solution**

Ensure the [url](/docs/api/parameters/url) provided reaches the destination URL in less than 10 hops.

## EPAGERANGE

**Message**

The `pdf.pageRanges` value is outside the target document.

**Solution**

The [pdf.pageRanges](/docs/api/parameters/pdf/pageRanges) provided starts past the last page of the document, so there is nothing to render.

Request a range the document actually has, or drop the parameter to render all of it.

## EPDFTOOLARGE

**Message**

The target document is too large to render as a PDF within the time budget.

**Solution**

The [pdf](/docs/api/parameters/pdf) rendering could not finish before the request [timeout](/docs/api/parameters/timeout), even after splitting the document into parallel page ranges. A [detached](/docs/api/parameters/detach) request prints the document in one pass, so it answers this error as soon as the document loads too large for that.

Reduce the amount of content to rasterize with a smaller [pdf.scale](/docs/api/parameters/pdf), or split the source into shorter pages, and try again.

## EPRO

**Message**

The request has `x-api-key` header present and it has been performed against [api.microlink.io](https://api.microlink.io) endpoint.

**Solution**

In order to [authenticate](/docs/api/basics/authentication/) your requests, you need to perform them against [pro.microlink.io](https://pro.microlink.io). Check [endpoint](/docs/api/basics/endpoint) to know more.

## EPROMPT

**Message**

You need a <Badge>PRO</Badge> plan for using `prompt` query parameter.

**Solution**

`prompt` writes and runs code against the page, so the free endpoint and a free API key both refuse it. Send the request with the [API key](/docs/api/basics/authentication) of a [paid plan](/pricing) to [pro.microlink.io](/docs/api/basics/endpoint). `prompt` next to [function](/docs/api/parameters/function) is a value for that function and is not affected.

## EPROXY

**Message**

You need a <ProBadge/> plan for using [proxy](/docs/api/parameters/proxy) query parameter.

**Solution**

Send the request with an [API key](/docs/api/basics/authentication). The free one works.

## EPROXYNEEDED

**Message**

The URL provided uses antibot protection. Upgrade to a <ProBadge/> plan.

Or, when Microlink's proxy cannot get past it either:

The URL provided uses antibot protection we could not get past. Try again later.

Or, when the request asks for media that only a residential proxy can read:

The video of `https://www.youtube.com/watch?v=9P6rdqiybaw` can only be read through a residential proxy. Upgrade to a <ProBadge/> plan.

The message says "audio" for an [audio](/docs/api/parameters/audio) request and "transcript" for a YouTube transcript.

**Solution**

Send the request with an [API key](/docs/api/basics/authentication), the free one included. Microlink can then retry the page's HTML through the [proxy](/docs/api/parameters/proxy). Some sites may still block it: then the second message comes back, and a later request can succeed.

The media case happens on the free endpoint when a request asks for:

- the [video](/docs/api/parameters/video) or [audio](/docs/api/parameters/audio) of a YouTube or Instagram page that blocks datacenter traffic.
- the [video](/docs/api/parameters/video) of a TikTok video.
- the transcript of a YouTube video, with [markdown](/docs/api/parameters/markdown) or [text](/docs/api/parameters/text) on a `watch`, `youtu.be`, `shorts`, or `embed` URL.

Any API key, the free one included, on `pro.microlink.io` goes through the residential exit for them. A request that asks for none of these is not affected.

## ERATE

**Message**

Your daily rate limit has been reached. You need to wait or extend your plan.

**Solution**

You need to extend your [rate limit](/docs/api/basics/rate-limit/) quota or wait until you’re quota reset.

## ESCREENSHOTTOOLARGE

**Message**

The target page is too tall to scroll and capture as a full-page screenshot within the time budget.

**Solution**

A [screenshot.fullPage](/docs/api/parameters/screenshot/fullPage) request scrolls the page before it captures it. When the scroll and the capture cannot finish before the request [timeout](/docs/api/parameters/timeout), the request is answered early with status `422`.

Capture a smaller region: drop `screenshot.fullPage`, and use [screenshot.clip](/docs/api/parameters/screenshot/clip) for a rectangle of the page or [screenshot.element](/docs/api/parameters/screenshot/element) for one section. If you need the whole page, give the request more time: remove a shorter `timeout`, use a plan with a [longer one](/docs/api/parameters/timeout#plan-limits), or [detach](/docs/api/parameters/detach) the request.

## ETIMEOUT

**Message**

The request reached maximum timeout.

**Solution**

When the target [url](/docs/api/parameters/url) reached the [timeout](/docs/api/parameters/timeout) associated with the request lifecycle, this error is thrown.

In order to avoid this error, the request should be resolved before timeout. The maximum is {FREE_PLAN_REQUEST_TIMEOUT_SECONDS} seconds on the free plan, {PAID_PLAN_REQUEST_TIMEOUTS}. On a paid plan, a `timeout` above your plan's maximum is refused with an error that names it and, when a bigger plan allows more, links to the [upgrade page](https://dashboard.microlink.io/subscriptions). See [plan limits](/docs/api/parameters/timeout#plan-limits).

## EUNREACHABLE

**Message**

The URL did not respond after 9.5s.

The URL answered 404 with a response the browser cannot show.

**Solution**

With the first message, the target [url](/docs/api/parameters/url) sent no response within the time Microlink waited for it, and the message says how long that was. No status code came back: the host did not resolve, the connection did not open, or the server did not answer in time.

With the second message, the target did answer, but with an error status (`400` or above) and a body a browser cannot display, such as a `404` sent as `application/zip`. There is no page to work on, so [screenshot](/docs/api/parameters/screenshot), [pdf](/docs/api/parameters/pdf), [brand](/docs/api/parameters/brand) and [network](/docs/api/parameters/network) requests are refused instead of answering with the browser's own error page. An error status with an HTML page, or with an empty body, is still captured. Retrying gets the same answer until the target changes what it sends, so check the URL.

Both messages fail with HTTP status `424`. A [function](/docs/api/parameters/function) that runs on the loaded page does not run, because there is no page to run it on. The response carries a `Retry-After` header in seconds. A target that does not answer is often down or throttling traffic for a while, so retrying immediately usually gets the same answer.

```js
import mql from '@microlink/mql'

const url = 'https://example.com'

try {
  await mql(url)
} catch (error) {
  if (error.code !== 'EUNREACHABLE') throw error
  const retryAfter = Number(error.headers['retry-after'] ?? 60)
  // queue `url` again in `retryAfter` seconds
}
```

## EURITOOLONG

**Message**

The URL is longer than 16,384 characters.

**Solution**

On `pro.microlink.io`, the whole request URL, the API address and every query parameter included, can have up to 16,384 characters. A longer one is answered with status `414` before it reaches the API. The API only takes `GET` requests, so shorten the URL: minify long [function](/docs/api/parameters/function) code, send fewer [data](/docs/api/parameters/data) rules, or split the work into several requests.

## ETTL

**Message**

You need a <ProBadge/> plan for using [ttl](/docs/api/parameters/ttl) query parameter.

**Solution**

Send the request with an [API key](/docs/api/basics/authentication). The free one works.

## ESTTL

**Message**

You need a <ProBadge/> plan for using [staleTtl](/docs/api/parameters/staleTtl) query parameter.

**Solution**

Send the request with an [API key](/docs/api/basics/authentication). The free one works.
