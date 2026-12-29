---
title: 'url'
description: 'The primary address of the website you want to process. The url parameter is the core requirement for any Microlink API request, serving as the base for metadata extraction.'
---

import { MultiCodeEditorInteractive } from 'components/markdown/MultiCodeEditorInteractive'
import { Figcaption } from 'components/markdown/Figcaption'
import { Type } from 'components/markdown/Type'

**required**

Type: <Type children='<string>'/>

The target URL for getting information based on the content.

<MultiCodeEditorInteractive mqlCode={{ url: 'https://kikobeats.com' }} />

<Figcaption children="The url parameter is the only required parameter for any Microlink API request." />

## URL requirements

The URL provided must be:

- **Publicly reachable** by the service (no localhost or private IPs)
- **Well-formed** following the [WHATWG URL](https://nodejs.org/api/url.html#url_the_whatwg_url_api) standard
- **Including protocol** (http:// or https://)

An [email address](#email-addresses) is the one exception to the last two: it is read as the URL of its domain.

If you want to extract content behind a login panel, the URL provided should contain the authentication step as part of the query string, or provide the authentication credentials using [headers](/docs/api/parameters/headers).

## URL encoding

If the URL provided has query string parameters, they should be properly escaped to not interfere with the Microlink API query parameters.

<MultiCodeEditorInteractive mqlCode={{ url: 'https://kikobeats.com?ref=microlink' }} />

<Figcaption children="URLs with query parameters are automatically encoded." />

Using the [SDK](/docs/sdk/getting-started/overview) or the [Microlink CLI](/docs/api/getting-started/cli) will escape the URL properly. Otherwise, you need to escape it using [encodeURIComponent](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/encodeURIComponent) or equivalent.

## Protocol handling

The protocol matters: If the target URL has relative URLs inside (e.g., images or videos), then the URL provided will be used to resolve relative URLs into absolute.

This means that if you provide HTTPS, then all relative URLs will be resolved under SSL.

## Common URL patterns

Here are examples of different URL types you can process:

**Standard websites**

<MultiCodeEditorInteractive mqlCode={{ url: 'https://github.com/microlinkhq' }} />

**URLs with fragments**

<MultiCodeEditorInteractive mqlCode={{ url: 'https://microlink.io/docs/api/parameters/url#url-requirements' }} />

**Internationalized domain names**

<MultiCodeEditorInteractive mqlCode={{ url: 'https://例え.jp' }} />

## Email addresses

An email address is read as the website of its domain, so you can pass the address someone typed into a signup form, with or without `mailto:`:

```bash
# Both are answered as https://acme.com
curl -G https://api.microlink.io --data-urlencode 'url=ana@acme.com' -d screenshot=true
curl -G https://api.microlink.io --data-urlencode 'url=mailto:ana@acme.com' -d screenshot=true
```

[Encode the address](#url-encoding) like any other value: a `+` left as it is in a query string is read as a space, so `ana+news@acme.com` would be answered with **EINVALURL**.

The response, with every other parameter, is the one `url=https://acme.com` gets. The part before the `@` is never used, so every address of a domain shares one response and one [unified cache](/docs/api/basics/cache) entry.

It is a plain rewrite with no list of email providers: `ana@gmail.com` is read as `https://gmail.com`. When the domain has no website, you get the same error its URL gives.

The whole value has to be one address. These are answered with **EINVALURL**:

- An address followed by a path, a port or a query, such as `ana@acme.com/about` or `ana@acme.com:8080`
- Two addresses in one value
- A domain with no dot or an IP address, such as `ana@localhost`
- A URL with credentials, such as `https://ana@acme.com`

The [SDK](/docs/sdk/getting-started/overview) and the [Microlink CLI](/docs/api/getting-started/cli) check that `url` is a URL before they send it, so pass them the domain (`https://acme.com`) instead of the address.

## Error handling

If the URL cannot be processed, you'll receive one of these error codes:

- **EINVALURL**: The URL format is invalid
- **EFORBIDDENURL**: The URL resolves to a forbidden IP range
- **EMAXREDIRECTS**: Too many redirects (more than 10 hops)
- **ETIMEOUT**: The URL took too long to respond
- **EUNREACHABLE**: The URL sent no response in the time Microlink waited for it, or answered an error status with a response the browser cannot show
- **EGOOGLELINK**: The URL is a [Google goto link](/blog/google-goto-urls-explained) that Google holds longer than the request can wait; retry after `Retry-After`

See [error codes](/docs/api/basics/error-codes) for the complete list.
