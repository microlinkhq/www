---
title: 'proxy'
description: 'Bypass IP rate limits, CAPTCHAs, and regional restrictions using high-quality proxy rotation.'
isPro: true
---

import { MultiCodeEditorInteractive } from 'components/markdown/MultiCodeEditorInteractive'
import { Type, TypeContainer } from 'components/markdown/Type'

Type: <TypeContainer><Type children='<string>'/> | <Type children='<object>'/></TypeContainer><br/>

It sets the proxy HTTP server for resolving any internal sub-requests over the target [url](/docs/api/parameters/url).

![](/images/proxy.png)

We provide an **automatic proxy resolution** included with any [API key](/docs/api/basics/authentication), the free one too. It can retry detected antibot blocks when Microlink fetches a page's HTML, as for metadata, Markdown, text, HTML and data extraction. With an API key, a screenshot or PDF blocked by a bot wall is retried from the HTML that got through. If that fails too, the request returns [EPROXYNEEDED](/docs/api/basics/error-codes#eproxyneeded). Set `proxy.location` or `proxy.url` to route the whole capture through a proxy.

Our automatic proxy resolution is well-tested against [Top 500](/blog/microlink-proxy-how-it-works) most popular worldwide websites.

Pin the request to a country with [location](/docs/api/parameters/proxy/location), or provide your own proxy server with [url](/docs/api/parameters/proxy/url):

<MultiCodeEditorInteractive mqlCode={{ url: 'https://geolocation.microlink.io', proxy: { location: 'us' } }} />

<MultiCodeEditorInteractive mqlCode={{ url: 'https://geolocation.microlink.io', proxy: { url: 'https://myproxy:603f60f5@superproxy.cool:8001' } }} />

The [url](/docs/api/parameters/proxy/url) must be a [WHATWG URL](https://nodejs.org/api/url.html#url_the_whatwg_url_api). A bare `proxy` string is still accepted and treated as `proxy.url`.

The automatic proxy resolution doesn't run for a target [url](/docs/api/parameters/url) on a port other than 80 or 443, and setting [proxy.location](/docs/api/parameters/proxy/location) on it is rejected with [EINVALQUERY](/docs/api/basics/error-codes#einvalquery). Your own [proxy.url](/docs/api/parameters/proxy/url) still applies.

Check the `x-fetch-mode` response header. A value ending in <Type children="'-proxy'"/> means the HTML fetch used a proxy. It doesn't show how a screenshot or PDF was routed. With [sitemap](/docs/api/parameters/sitemap#blocked-sites), it means that a blocked `robots.txt` or sitemap was read through one.

```bash{5}
HTTP/2 200
content-type: application/json; charset=utf-8
x-response-time: 1.7s
x-pricing-plan: pro
x-fetch-mode: prerender-proxy
x-cache-ttl: 86400000
x-request-id: iad:2eb66538-0a16-4c56-b613-511d99507c9f
x-cache-status: MISS
cache-control: public, must-revalidate, max-age=0
x-fetch-time: 0ms
```
