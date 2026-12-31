---
title: 'Format'
description: 'Understand the Microlink API response format based on the JSend specification. Learn about status codes, JSON data payloads, and how to handle error messages.'
---

import { Type } from 'components/markdown/Type'

Responses are **JSON**, except when you ask for one value with [embed](/docs/api/parameters/embed): then the API answers with that value itself, such as an image or an HTML document.

The JSON follows the [JSend](https://github.com/omniti-labs/jsend) specification. Every response has a `status`, and the other fields depend on it:

```json
{
  "status": "success",
  "data": { "title": "Example Domain" },
  "statusCode": 200,
  "headers": { "content-type": "text/html" },
  "redirects": []
}
```

```json
{
  "status": "fail",
  "code": "EINVALURL",
  "message": "The request has been not processed. See the errors above to know why.",
  "more": "https://microlink.io/einvalurl",
  "report": "https://feedback.microlink.io/api/v1/feedback?…",
  "data": { "url": "The URL `notaurl` is not valid. Ensure it has protocol, hostname and is reachable." }
}
```

A `pending` response is `{ "status": "pending" }`. A [crawl](/docs/api/parameters/crawl#while-it-runs) adds how far it is in `data.crawl`.

<H2>status</H2>

Type: <Type children='<string>'/>

The status associated with the response. The value can be:

- <Type children="'success'"/>: The request was resolved successfully. Associated with a <Type children='2xx'/> HTTP status code other than <Type children='202'/>.
- <Type children="'pending'"/>: A [detach](/docs/api/parameters/detach) request is queued or running, or a [crawl](/docs/api/parameters/crawl) is running. Associated with the <Type children='202'/> HTTP status code. Send the same request again later.
- <Type children="'fail'"/>: The request failed. Associated with a <Type children='4xx'/> or <Type children='5xx'/> HTTP status code: a <Type children='4xx'/> usually means a missing or wrong value for a parameter, and a <Type children='5xx'/> something that went wrong on our side. The [error code](/docs/api/basics/error-codes) says which.

A simple rule here is, if the request was resolved successfully, then the <Type children="'success'"/> status will be associated. In other case it is <Type children="'fail'"/>, and the HTTP status code tells a client error from a server one.

<H2>data</H2>

Type: <Type children='<object>'/>

On <Type children="'success'"/>, the [data fields](/docs/api/getting-started/data-fields) of the page. On <Type children="'fail'"/>, when present, what went wrong, keyed by the parameter it is about.

<H2>warnings</H2>

*Optional*<br />
Type: <Type children='<object>'/>

On <Type children="'success'"/>, why a [function of your own](/docs/api/parameters/data#your-own-function) gave no value, keyed by the parameter it is about, such as `data.stock.type`.

<H2>statusCode</H2>

Type: <Type children='<number>'/>

On <Type children="'success'"/>, the HTTP status code the target URL answered with, when known.

<H2>headers</H2>

Type: <Type children='<object>'/>

On <Type children="'success'"/>, the HTTP response headers of the target URL.

<H2>redirects</H2>

Type: <Type children='<array>'/>

On <Type children="'success'"/>, the redirects followed to reach the target URL, when known.

<H2>code</H2>

Type: <Type children='<string>'/>

On <Type children="'fail'"/>, the [error code](/docs/api/basics/error-codes), such as `EINVALURL` or `EAUTH`.

<H2>message</H2>

*Optional*<br />
Type: <Type children='<string>'/>

On <Type children="'fail'"/>, a human readable sentence. When the response has `data`, the details of the error are there.

<H2>more</H2>

Type: <Type children='<string>'/>

On <Type children="'fail'"/>, a link to the documentation of the error code.

<H2>report</H2>

*Optional*<br />
Type: <Type children='<string>'/>

On <Type children="'fail'"/>, a link to report the problem to us, with the request already filled in.
