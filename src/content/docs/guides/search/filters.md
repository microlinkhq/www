---
title: 'Search: Dates and sites'
description: 'Limit a search to the pages published between two dates, or to the sites you choose. Use it to see what a few sites published last month about a topic.'
---

import { SdkExample } from 'components/markdown/SdkExample'
import { Link } from 'components/elements/Link'
import {
  DETACHED_REQUEST_TIMEOUT_MINUTES,
  FREE_PLAN_REQUEST_TIMEOUT_SECONDS,
  MAX_PLAN_REQUEST_TIMEOUT_SECONDS
} from 'helpers/plan-timeouts'

Limit a search to the pages published between two dates, to the sites you choose, or both.

## What a few sites published in one month

This search gets what GitHub and Hacker News published about web scraping in November 2026:

<SdkExample mqlCode={{
  url: 'https://microlink.google/web+scraping?from=2026-11-01&to=2026-11-30&include=github.com&include=news.ycombinator.com'
}}>

```js
const page = await microlink.search('web scraping', {
  from: '2026-11-01',
  to: '2026-11-30',
  include: ['github.com', 'news.ycombinator.com']
})

page.results[0]
// {
//   title: 'The Web Scraping Insider',
//   url: 'https://github.com/The-Web-Scraping-Insider',
//   description: "The Web Scraping Insider is a roundup of what's happening in professional web scraping, built on production data rather than marketing decks: Proxy economics ...",
//   date: '2026-11-04T12:00:00.000Z'
// }
```

</SdkExample>

`page.next()` keeps the filters, so the next page has the same dates and sites.

The filters need version 1.17.0 of [microlink.io](https://www.npmjs.com/package/microlink.io) or later. The command line takes them as flags:

```bash
microlink search "web scraping" --from 2026-11-01 --to 2026-11-30 --include github.com --include news.ycombinator.com
```

## Filters

| Filter | Value | Search types |
|--------|-------|--------------|
| `from` | The first day, such as `2026-11-01` | `search`, `news`, `videos`, `images` |
| `to` | The last day, such as `2026-11-30` | `search`, `news`, `videos`, `images` |
| `include` | A domain to search in, such as `github.com` | `search`, `videos`, `images` |
| `exclude` | A domain to leave out, such as `gist.github.com` | `search`, `videos`, `images` |

- `from` and `to` include both days, and each one works alone. Neither goes with `period`.
- `include` and `exclude` take a domain or a list. A search takes up to 10 domains, counting both together.
- A domain covers its subdomains: `github.com` also covers `gist.github.com`.
- `page.html()` and `page.markdown()` get the results page of Google without the filters. The methods of each result are not affected.

Set the search type with `type`. This search gets the news of November 2026:

<SdkExample mqlCode={{
  url: 'https://microlink.google/browser+automation?type=news&from=2026-11-01&to=2026-11-30'
}}>

```js
const page = await microlink.search('browser automation', {
  type: 'news',
  from: '2026-11-01',
  to: '2026-11-30'
})
```

</SdkExample>

## Time limits

A search with dates or sites can take a minute, because Google holds back some of its links. It can take up to {MAX_PLAN_REQUEST_TIMEOUT_SECONDS} seconds, within the [time limit of your plan](/docs/api/parameters/timeout#plan-limits), which is {FREE_PLAN_REQUEST_TIMEOUT_SECONDS} seconds on the free one. A search that reaches the limit may answer fewer results.

To give it more time, set [detach](/docs/api/parameters/detach). The search then runs in the background for up to {DETACHED_REQUEST_TIMEOUT_MINUTES} minutes, on any plan, and `search` waits for the results:

<SdkExample mqlCode={{
  url: 'https://microlink.google/kubernetes+operator+pattern?include=github.com&include=news.ycombinator.com&include=reddit.com',
  detach: true
}}>

```js
const page = await microlink.search('kubernetes operator pattern', {
  include: ['github.com', 'news.ycombinator.com', 'reddit.com'],
  detach: true
})
```

</SdkExample>

`page.next()` runs in the background too. `detach` needs version 1.19.0 of [microlink.io](https://www.npmjs.com/package/microlink.io) or later. The command line takes it as a flag:

```bash
microlink search "kubernetes operator pattern" --include github.com --include news.ycombinator.com --include reddit.com --detach
```

To get the results at a URL of yours instead of waiting, set a [webhook](/docs/api/parameters/detach/webhook). `search` then returns `undefined` as soon as the API accepts the search:

```js
const page = await microlink.search('kubernetes operator pattern', {
  include: ['github.com', 'news.ycombinator.com', 'reddit.com'],
  detach: { webhook: 'https://example.com/microlink' }
})
```

When the results are in the [cache](/docs/api/basics/cache), `search` returns them at once and nothing goes to the webhook, so check `page` first.

[Without the SDK](#without-the-sdk), add `detach=true` to the request. The API answers `202` while the search runs. Send [the same request again](/docs/guides/common/background-requests) until it answers with the results.

- Without `detach`, set the timeout of your HTTP client above {MAX_PLAN_REQUEST_TIMEOUT_SECONDS} seconds.
- The same search within 24 hours comes from the [cache](/docs/api/basics/cache), so it answers at once.

## Dates in the results

A web result has a `date` when Google gives one, with or without filters. Google often gives a relative date, such as "1 month ago", most of all for news and videos. The `date` is then an estimate: days off for a recent page, months off for an old one. An estimated date can fall outside the dates you asked for.

## Without the SDK

The filters are part of the search address, which goes in [url](/docs/api/parameters/url). Repeat `include` or `exclude` to send several domains:

```bash
curl -G "https://pro.microlink.io" \
  -H "x-api-key: $MICROLINK_API_KEY" \
  --data-urlencode "url=https://microlink.google/web%20scraping?from=2026-11-01&to=2026-11-30&include=github.com&include=news.ycombinator.com"
```

Encode the whole address, as `--data-urlencode` does. Otherwise the API reads `to` and `include` as its own parameters. The results are in `data.results`.

## Errors

A filter that the search cannot use fails with [EINVALQUERY](/docs/api/basics/error-codes#einvalquery). The reason is in `data`, under the name of the parameter:

<SdkExample mqlCode={{
  url: 'https://microlink.google/web+scraping?from=2026-13-01'
}}>

```js
try {
  await microlink.search('web scraping', { from: '2026-13-01' })
} catch (error) {
  console.log(error.code, error.data)
  // EINVALQUERY { from: 'The `from` query parameter must be a date like `2026-11-01`.' }
}
```

</SdkExample>

| Filters | Reason |
|---------|--------|
| `from` is not a date | The `from` query parameter must be a date like `2026-11-01`. |
| `from` is after `to` | The `from` query parameter must be the same day as `to` or an earlier one. |
| `from` with `period` | The `period` query parameter cannot be combined with `from` or `to`. |
| `from` with the type `maps` | The `from` query parameter only works with these search types: `search`, `news`, `videos`, `images`. |
| `include` with the type `news` | The `include` query parameter only works with these search types: `search`, `videos`, `images`. |
| `exclude` with a full URL | The `exclude` query parameter must be a domain like `github.com`, without protocol or path. Repeat the parameter to send several. |
| 11 domains | The `include` query parameter can hold at most 10 domains, counting `include` and `exclude` together. |

## See also

- <Link href='/docs/guides/search/news' children='News' />: recent articles with publisher and date.
- <Link href='/docs/guides/search/patterns' children='Integration patterns' />: agents, RAG pipelines and news monitoring.
