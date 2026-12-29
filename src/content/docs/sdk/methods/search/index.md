---
title: 'search'
isPro: true
description: 'Get Google results as structured data with the Microlink SDK: web, news, images, videos, places, maps, shopping, scholar, patents, and autocomplete, with pagination and per-result content expansion.'
---

import { SdkExample } from 'components/markdown/SdkExample'
import SearchType from './search.md'
import News from './news.md'
import Images from './images.md'
import Videos from './videos.md'
import Places from './places.md'
import Maps from './maps.md'
import Shopping from './shopping.md'
import Scholar from './scholar.md'
import Patents from './patents.md'
import Autocomplete from './autocomplete.md'

Google results as structured data. Unlike the other methods, `search` takes a query instead of a URL and requires an [apiKey](/docs/sdk/getting-started/overview#authentication) on every request:

<SdkExample mqlCode={{
  url: 'https://microlink.google/Lotus+Elise+S2'
}}>

```js
const microlink = createClient({ apiKey: process.env.MICROLINK_API_KEY })

const page = await microlink.search('Lotus Elise S2')

console.log(page.results)
```

</SdkExample>

The resolved page carries `results` (the shape of each item depends on `type`) plus page extras such as `knowledgeGraph` when the vertical returns them. Every example on this page assumes the `microlink` client above.

## A type

`type` routes the query to a Google surface. Each one has its own result shape:

| Type | What you get |
|------|----------------|
| [search](#search) | Web results, knowledge graph, related questions, related searches (default) |
| [news](#news) | Articles with publisher, date, and thumbnail |
| [images](#images) | Full-resolution image URLs with dimensions |
| [videos](#videos) | Video metadata with duration and channel |
| [places](#places) | Local listings with coordinates and contact info |
| [maps](#maps) | Rich place data with hours, ratings, and pricing |
| [shopping](#shopping) | Product listings with parsed prices |
| [scholar](#scholar) | Academic papers with citations and PDF links |
| [patents](#patents) | Patent filings with ISO 8601 dates |
| [autocomplete](#autocomplete) | Query suggestions |

Omit `type` and you get [search](#search). Start with the lightest surface that answers the question.

## Search

<SearchType />

## News

<News />

## Images

<Images />

## Videos

<Videos />

## Places

<Places />

## Maps

<Maps />

## Shopping

<Shopping />

## Scholar

<Scholar />

## Patents

<Patents />

## Autocomplete

<Autocomplete />

## Options

- [type](#a-type) `<string>`: the search vertical. One of the values above (default: `'search'`).
- `limit` `<number>`: the maximum number of results per page.
- `location` `<string>`: a two-letter country code geo-targeting the results, e.g. `'us'` or `'es'`.
- `period` `<string>`: restricts results by recency: `'hour'`, `'day'`, `'week'`, `'month'`, or `'year'`.
- `from` `<string>`: the first day of the results, such as `'2026-11-01'`. Not with `period`.
- `to` `<string>`: the last day of the results, such as `'2026-11-30'`. Not with `period`.
- `include` `<string | string[]>`: the domains to search in, such as `'github.com'`.
- `exclude` `<string | string[]>`: the domains to leave out.
- `page` `<number>`: the results page to fetch (default: `1`).
- `detach` `<boolean> | <object>`: runs the search in the background and waits for the results, for a search that needs more than the time limit of your plan. With `{ webhook: 'https://…' }`, the results go to that URL and `search` returns `undefined`, or the results at once when they are cached. See [time limits](/docs/guides/search/filters#time-limits).
- `html` `<boolean>`: eagerly fetches the HTML of the results page and of every result (default: `false`).
- `markdown` `<boolean>`: eagerly fetches the Markdown of the results page and of every result (default: `false`).

<SdkExample mqlCode={{
  url: 'https://microlink.google/open+source+llm/10/us?type=news&period=week'
}}>

```js
const { results } = await microlink.search('open source llm', {
  type: 'news',
  period: 'week',
  location: 'us',
  limit: 10
})
```

</SdkExample>

`search` issues its requests through its own transport, so the [shared options](/docs/sdk/getting-started/options) for browser and page control don't apply; `timeout` and `detach` do.

The dates work with `search`, `news`, `videos` and `images`. The domains work with `search`, `videos` and `images`, 10 at most between `include` and `exclude`. See [dates and sites](/docs/guides/search/filters) for examples and errors.

## Pagination

Every page exposes `next()`, which resolves to the following page of the same query with the same options:

```js
const first = await microlink.search('node.js frameworks')
const second = await first.next()
```

Or jump straight to a page with the `page` option:

<SdkExample mqlCode={{
  url: 'https://microlink.google/node.js+frameworks?page=3'
}}>

```js
const { results } = await microlink.search('node.js frameworks', { page: 3 })
```

</SdkExample>

## Content expansion

Results that carry a `url` can expand themselves lazily: `result.markdown()` and `result.html()` fetch the linked page through Microlink and resolve to its content, so an agent can read only the results worth reading. Autocomplete results expose only `value` and have nothing to expand. The page itself exposes the same `markdown()` and `html()` for the results page:

```js
const page = await microlink.search('web performance budgets', { limit: 3 })

for (const result of page.results) {
  const markdown = await result.markdown()
  console.log(result.title, markdown.length)
}
```

Pass `markdown: true` or `html: true` to fetch everything up front instead; the matching field (`result.markdown` or `result.html`, and the page's own) then holds the content as a string, not a function. Those options apply to URL-backed results only.

See the [search guide](/docs/guides/search) for workflow-first pages per surface and [integration patterns](/docs/guides/search/patterns) for agents, RAG, and monitoring.
