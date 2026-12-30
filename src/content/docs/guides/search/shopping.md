---
title: 'Search: Shopping'
description: 'Product listings with parsed prices and structured ratings. Use it for product intelligence, price comparison, and merchant research.'
---

import { SdkExample } from 'components/markdown/SdkExample'
import { Link } from 'components/elements/Link'

Product listings with parsed prices and structured ratings. Use it for product intelligence, price comparison, and merchant research.

<SdkExample mqlCode={{
  url: 'https://microlink.google/macbook+pro?type=shopping'
}}>

```js
const page = await microlink.search('macbook pro', { type: 'shopping' })
```

</SdkExample>

## Result fields

| Field | Type | Description |
|-------|------|-------------|
| `title` | `string` | Product name |
| `url` | `string` | Merchant URL |
| `publisher` | `string` | Merchant or retailer name |
| `price` | `{ symbol, amount }?` or `{ raw }` | Currency symbol and numeric amount when the price string parses, `{ raw }` when it does not, absent when there is no price |
| `image` | `{ url }?` | Product image |
| `rating` | `{ score, total, reviews? }?` | Rating with score, total (scale), and review count |
| `id` | `string?` | Product identifier |

<SdkExample mqlCode={{
  url: 'https://microlink.google/macbook+pro?type=shopping'
}}>

```js
const page = await microlink.search('macbook pro', { type: 'shopping' })

page.results[0]
// {
//   title: '14-inch MacBook Pro Apple M5 chip CPU and GPU',
//   url: 'https://www.google.com/search?ibp=oshop&q=macbook+pro&prds=...',
//   publisher: 'Apple',
//   price: { symbol: '$', amount: 1699 },
//   rating: { score: 4.8, total: 5, reviews: 2400 },
//   id: '1293272249390991376'
// }
```

</SdkExample>

Parsed prices carry a numeric `amount`, so there is no need to strip currency strings in your pipeline. Keep only the results that have one:

<SdkExample mqlCode={{
  url: 'https://microlink.google/macbook+pro?type=shopping'
}}>

```js
const page = await microlink.search('macbook pro', { type: 'shopping' })

const priced = page.results.filter(r => typeof r.price?.amount === 'number')
const affordable = priced.filter(r => r.price.amount < 500)
const avgPrice = priced.reduce((sum, r) => sum + r.price.amount, 0) / priced.length
```

</SdkExample>

## See also

- <Link href='/docs/guides/search/search' children='Web Search' />: when you need general web results instead of product listings.
- <Link href='/docs/guides/search/patterns' children='Integration patterns' />: product intelligence and price monitoring workflows.
