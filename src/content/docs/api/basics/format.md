---
title: 'Format'
description: 'Understand the Microlink API response format based on the JSend specification. Learn about status codes, JSON data payloads, and how to handle error messages.'
---

import { Type } from 'components/markdown/Type'

All the responses are served as **JSON**.

The response format is based on [JSend](https://labs.omniti.com/labs/jsend) specification. That means every API response have the following fields:

<H2>status</H2>

Type: <Type children='<string>'/>

The status associated with the response. The value can be:

- <Type children="'success'"/>: The request was resolved successfully. Associated with a <Type children='2xx'/> HTTP status code other than <Type children='202'/>.
- <Type children="'pending'"/>: A [detach](/docs/api/parameters/detach) request is queued or running. Associated with the <Type children='202'/> HTTP status code. Send the same request again later.
- <Type children="'fail'"/>: The request failed. Associated with a <Type children='4xx'/> or <Type children='5xx'/> HTTP status code: a <Type children='4xx'/> usually means a missing or wrong value for a parameter, and a <Type children='5xx'/> something that went wrong on our side. The [error code](/docs/api/basics/error-codes) says which.

A simple rule here is, if the request was resolved successfully, then the <Type children="'success'"/> status will be associated. In other case it is <Type children="'fail'"/>, and the HTTP status code tells a client error from a server one.

<H2>data</H2>

Type: <Type children='<object>'/>

The API response payload.

<H2>message</H2>

*Optional*<br />
Type: <Type children='<string>'/>

An human readable extra information, such as an error message or explanation.

<H2>more</H2>

*Optional*<br />
Type: <Type children='<string>'/>

An additional link pointing to external resource for reading more about `message`.


