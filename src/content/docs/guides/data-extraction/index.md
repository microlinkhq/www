---
title: 'Data extraction'
description: 'Extract exactly the fields you need from any page with Microlink API, understand how extraction rules shape the response, and choose the right next step for dynamic or private targets.'
---

import { Figcaption } from 'components/markdown/Figcaption'
import { MultiCodeEditorInteractive } from 'components/markdown/MultiCodeEditorInteractive'
import { Link } from 'components/elements/Link'
import ProBadge from 'components/patterns/ProBadge/ProBadge'
import { FREE_PLAN_REQUESTS_PER_DAY } from 'helpers/free-tier'

Custom data extraction with the [web scraping API](/scraping) starts with two things: the target `url` and a `data` object.

Each key inside `data` becomes a field in the response, and each rule tells Microlink how to obtain that field from the page. A key [can't be `prototype` or a name every object inherits](/docs/api/parameters/data#response-structure), such as `constructor`. For a worked example, see how to [turn a website into JSON](/use-cases/scraping/website-to-json).

<MultiCodeEditorInteractive
  height={550}
  mqlCode={{
    url: 'https://news.ycombinator.com',
    data: {
      story: {
        selector: '.athing',
        attr: {
          title: { selector: '.titleline > a', attr: 'text' },
          href: { selector: '.titleline > a', attr: 'href', type: 'url' }
        }
      }
    },
    meta: false
  }}
/>

<Figcaption>Run the request and inspect <code>data.story</code>. The field name comes from your key, and the nested object comes from the rule shape you declared.</Figcaption>

## SDK installation

To run the JavaScript examples with the SDK, install `microlink.io`:

```bash
npm install microlink.io --save
```

It works in Node.js, Edge runtimes, and the browser. See the <Link href='/docs/sdk/getting-started/overview' children='SDK overview' /> for the environment-specific setup.

If you are using another language, you do not need to install the SDK to follow this guide. You can use the terminal examples or call the API directly from any HTTP client.

## How data extraction works

The `data` object is your output schema. A field can be:

- A single value extracted with `selector` and `attr`.
- A list extracted with `selectorAll`.
- A structured object built with nested `attr` rules.
- A fallback array of rules tried in priority order.
- A computed value produced with `evaluate`.

<MultiCodeEditorInteractive
  height={400}
  mqlCode={{
    url: 'https://news.ycombinator.com',
    data: {
      stories: {
        selectorAll: '.athing',
        attr: {
          title: {
            selector: '.titleline > a',
            attr: 'text'
          },
          href: {
            selector: '.titleline > a',
            attr: 'href',
            type: 'url'
          }
        }
      }
    },
    meta: false
  }}
/>

This guide uses the `data` object form consistently because it keeps the response shape and the extraction logic in one place.

## The response

The response contains the fields you declared under `data`:

```json
{
  "status": "success",
  "data": {
    "story": {
      "title": "Launch HN: Example",
      "href": "https://example.com"
    }
  }
}
```

If `meta` stays enabled, your custom fields live alongside normalized metadata such as `title`, `description`, `image`, and `url`.

## Choose an extraction pattern

| Need | Best pattern | Why |
|------|--------------|-----|
| One field from one element | `selector` + `attr` | Smallest and easiest rule to maintain |
| A repeated list of values | `selectorAll` | Returns an array instead of only the first match |
| A structured object or list of objects | Nested `attr` rules | Keeps related fields grouped together |
| Serialized page content | `attr: 'text'`, `attr: 'html'`, or `attr: 'markdown'` | Useful for indexing, content pipelines, and exports |
| A JSON endpoint | `attr: 'json'` | Parses the response body and returns structured data |
| Data the page loads from its own API | [network](/docs/api/parameters/network) <ProBadge /> | Returns the API's answer, with no selectors to maintain |
| A computed or awkward value | `evaluate` or fallback rules | Helps when one selector is not enough |

If your main goal is HTML-to-Markdown conversion, jump to <Link href='/docs/guides/content-conversion/url-to-markdown' children='Web page to Markdown' />. This guide focuses on the broader `data` utility.

## Skip metadata for faster responses

By default, the API also extracts normalized metadata. If you only need your custom fields, disable it:

<MultiCodeEditorInteractive
  height={220}
  mqlCode={{
    url: 'https://example.com',
    data: {
      title: {
        selector: 'title',
        attr: 'text'
      }
    },
    meta: false
  }}
/>

<Figcaption>Setting <code>meta: false</code> skips the extra metadata pass and is usually the biggest speedup for data-only requests.</Figcaption>

If you still need a few metadata fields, `meta` also accepts an object for selective extraction. See the <Link href='/docs/api/parameters/meta' children='meta reference' />.

## Using the raw URL

You can call the API directly from your browser address bar or any HTTP client:

```bash
https://api.microlink.io?url=https://example.com&data.title.selector=title&data.title.attr=text&meta=false
```

That returns JSON. To make the API URL return a single extracted field directly instead, use `embed=title` in [delivery and response shaping](/docs/guides/data-extraction/delivery-and-response).

## Free tier and API key

Sign up for a free API key at [dashboard.microlink.io](https://dashboard.microlink.io/signup): **{FREE_PLAN_REQUESTS_PER_DAY} free requests per day** with proxy, headers and ttl, to try the full data extraction flow. See [what the free key covers](/free).

For production volume, pick a <ProBadge /> plan: it raises the quota on the same key. Every plan, the free key included, has features such as [configurable TTL](/docs/api/parameters/ttl), [stale-while-revalidate caching](/docs/api/parameters/staleTtl), [custom headers](/docs/api/parameters/headers), and [proxy](/docs/api/parameters/proxy).

To authenticate, pass your API key as the `x-api-key` header:

<MultiCodeEditorInteractive
  height={220}
  mqlCode={{
    url: 'https://example.com',
    data: {
      title: {
        selector: 'title',
        attr: 'text'
      }
    },
    meta: false,
    apiKey: 'YOUR_API_TOKEN'
  }}
/>

<Figcaption>Sign in to Microlink, and every interactive example runs on your own API key.</Figcaption>

Throughout this guide, <ProBadge /> marks the features that need an API key, the free one included.

See the <Link href='/docs/api/basics/authentication' children='authentication' /> and <Link href='/docs/api/basics/rate-limit' children='rate limit' /> docs for details.

## What's next

Pick the next step based on the result you want:

- **[Defining rules](/docs/guides/data-extraction/defining-rules)**: model single fields, collections, nested objects, fallbacks, and computed values.
- **[Page preparation](/docs/guides/data-extraction/page-preparation)**: render the right page state, wait for dynamic content, and mutate the DOM before extraction.
- **[Page API](/docs/guides/data-extraction/page-api)**: get the data a page loads in the background, straight from its own API.
- **[Delivery and response shaping](/docs/guides/data-extraction/delivery-and-response)**: choose between full JSON, filtered payloads, and direct field responses.
- **[Caching and performance](/docs/guides/data-extraction/caching-and-performance)**: tune freshness, cache behavior, and extraction speed.
- **[Private pages](/docs/guides/data-extraction/private-pages)**: extract data from logged-in or header-dependent pages safely.
- **[Troubleshooting](/docs/guides/data-extraction/troubleshooting)**: fix empty fields, wrong selectors, timeouts, and blocked sites.

## See also

- <Link href='/docs/guides/content-conversion/url-to-markdown' children='Web page to Markdown' />: if you want the extracted content as Markdown rather than raw text or HTML.
- <Link href='/docs/guides/metadata' children='Metadata' />: if you only need standard link preview fields without custom rules.
- <Link href='/docs/guides/function' children='Function' />: if you need Puppeteer-level browser control beyond what `data` rules offer.
