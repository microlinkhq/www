---
title: 'Search: Dates and sites'
description: 'Limit a search to the pages published between two dates, or to the sites you choose. Use it to see what a few sites published last month about a topic.'
---

import { Link } from 'components/elements/Link'

Limit a search to the pages published between two dates, to the sites you choose, or both.

## What a few sites published last month

This request gets what GitHub and Hacker News published about web scraping in November 2026:

```bash
curl -G "https://pro.microlink.io" \
  -H "x-api-key: $MICROLINK_API_KEY" \
  --data-urlencode "url=https://microlink.google/web%20scraping?from=2026-11-01&to=2026-11-30&include=github.com&include=news.ycombinator.com"
```

The filters are part of the search address, which goes in [url](/docs/api/parameters/url). Encode the whole address, as `--data-urlencode` does. Otherwise the API reads `to` and `include` as its own parameters.

`data.results` has one object per page, and this is the first:

```json
{
  "title": "The Web Scraping Insider",
  "url": "https://github.com/The-Web-Scraping-Insider",
  "description": "The Web Scraping Insider is a roundup of what's happening in professional web scraping, built on production data rather than marketing decks: Proxy economics ...",
  "date": "2026-11-04T12:00:00.000Z"
}
```

## Filters

| Filter | Value | Search types |
|--------|-------|--------------|
| `from` | The first day, such as `2026-11-01` | `search`, `news`, `videos`, `images` |
| `to` | The last day, such as `2026-11-30` | `search`, `news`, `videos`, `images` |
| `include` | A domain to search in, such as `github.com` | `search`, `videos`, `images` |
| `exclude` | A domain to leave out, such as `gist.github.com` | `search`, `videos`, `images` |

- `from` and `to` include both days, and each one works alone. Neither goes with `period`.
- To send several domains, repeat the parameter. A request takes up to 10, counting `include` and `exclude` together.
- A domain covers its subdomains: `include=github.com` also returns pages of `gist.github.com`.

Set the search type with `type`. This request gets the news of November 2026:

```bash
curl -G "https://pro.microlink.io" \
  -H "x-api-key: $MICROLINK_API_KEY" \
  --data-urlencode "url=https://microlink.google/browser%20automation?type=news&from=2026-11-01&to=2026-11-30"
```

## Dates in the results

A web result has a `date` when Google gives one, with or without filters. News and videos often come from Google with a relative date, such as "1 month ago". Their `date` is then an estimate, and it can be some days off.

## Errors

A filter that the search cannot use fails with [EINVALQUERY](/docs/api/basics/error-codes#einvalquery), and the message names the filter:

| Request | Message |
|---------|---------|
| `from=2026-13-01` | The `from` query parameter must be a date like `2026-11-01`. |
| `from=2026-11-30&to=2026-11-01` | The `from` query parameter must be the same day as `to` or an earlier one. |
| `from=2026-11-01&period=week` | The `period` query parameter cannot be combined with `from` or `to`. |
| `type=maps&from=2026-11-01` | The `from` query parameter only works with these search types: `search`, `news`, `videos`, `images`. |
| `type=news&include=github.com` | The `include` query parameter only works with these search types: `search`, `videos`, `images`. |
| `exclude=https://github.com` | The `exclude` query parameter must be a domain like `github.com`, without protocol or path. Repeat the parameter to send several. |
| 11 domains | The `include` query parameter can hold at most 10 domains, counting `include` and `exclude` together. |

## See also

- <Link href='/docs/guides/search/news' children='News' />: recent articles with publisher and date.
- <Link href='/docs/guides/search/patterns' children='Integration patterns' />: agents, RAG pipelines and news monitoring.
