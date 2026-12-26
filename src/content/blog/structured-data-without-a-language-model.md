---
title: 'Structured data without a language model'
subtitle: 'Typed rules, checked values, and the JSON a page already loads'
description: 'Turn a web page into typed JSON with rules instead of a language model: prices with their currency, emails, phone numbers, checked values and API responses.'
authors:
  - kiko
date: '2026-12-26'
---

import { FREE_PLAN_REQUESTS_PER_DAY } from 'helpers/free-tier'
import { ENTRY_RATE_USD, LOWEST_RATE_USD, DEFAULT_PLAN, TOP_PLAN } from 'helpers/pro-plans'

You can turn a web page into clean JSON without a language model reading it. The [Microlink API](/scraping) opens the page in a browser, runs the rules you wrote, and returns each value with its type. The same page and the same rules give the same answer.

**TL;DR**

- **`price` reads `4.799 €` as 4799 euros.** It returns the amount, the currency and the symbol.
- `email` and `phone` read a whole page and return clean lists, with no selector to find.
- `enum`, `range` and `pattern` check a value. One that fails comes back as `null`.
- `network` returns the JSON a page loads in the background, so there is no HTML to parse.
- A request counts as one, whatever the number of rules in it.

## A shop page goes in, a list comes out

[Canyon's road bike page](https://www.canyon.com/de-de/rennrad/) is a German shop page that anyone can open. Each bike has a name and a price, written the German way: `4.799 €`.

One rule describes a bike, and `selectorAll` repeats it for every bike on the page:

```js
import createClient from 'microlink.io'

const microlink = createClient({ apiKey: process.env.MICROLINK_API_KEY })

const { bikes } = await microlink.extract(
  'https://www.canyon.com/de-de/rennrad/',
  {
    bikes: {
      selectorAll: '.productTileDefault',
      attr: {
        name: { selector: '.productTileDefault__productName', attr: 'text' },
        price: { selector: '.productTile__priceSale', attr: 'text', type: 'price' }
      }
    }
  }
)

console.log(bikes)
```

The page returned 22 bikes on 26 December 2026. These are the first two:

```json
[
  {
    "name": "Aeroad CF SLX 7 AXS",
    "price": { "amount": 4799, "currency": "EUR", "symbol": "€" }
  },
  {
    "name": "Aeroad CF SLX 7 Di2",
    "price": { "amount": 4799, "currency": "EUR", "symbol": "€" }
  }
]
```

Shops change their prices and their stock, so your run will show other values in the same shape.

## A European price is easy to read wrong

`4.799 €` is almost five thousand euros. JavaScript's `parseFloat` reads it as less than five. The API has a type for each reading:

| Text | `number` | `price` |
|---|---|---|
| `4.799 €` | `4.799` | `4799` in `EUR` |
| `1.234,56 €` | `1234.56` | `1234.56` in `EUR` |
| `£51.77` | `51.77` | `51.77` in `GBP` |

Use [price](/docs/sdk/methods/extract/type#prices-with-currency) for what a product costs, and `number` for ratings, counts and prices per unit.

`price` prefers no answer to a guess. A bare `$` returns `currency: null`, because several countries use it. A range such as `$10 - $20` returns `null`, because it is not one price.

## Contact details need no selector

Emails and phone numbers look the same on every site, so these two types can read the whole page. This is the [contact page of MIT](https://web.mit.edu/contact/):

```js
const { emails, phones } = await microlink.extract(
  'https://web.mit.edu/contact/',
  {
    emails: { selector: 'body', type: 'email' },
    phones: { selector: 'body', type: ['phone', { country: 'US' }] }
  }
)

console.log(emails)
// [
//   'admissions@mit.edu',
//   'gradadmissions@mit.edu',
//   'aacomments@mit.edu',
//   'campus-map@mit.edu'
// ]

console.log(phones)
// [ '+16172531000' ]
```

The page writes the number without a country code. `country` says which one to try, and the result is always in international format. Without it, only the numbers written with a `+` are found.

A page full of other numbers, such as a large shop, can give false phone numbers when you pass a `country`. Point the rule at the contact block there, not at `body`.

## A value that fails its check is null

A page changes, a selector now matches something else, and the wrong text ends up in your database. Three types stop it there. Each one says what a good value looks like:

```js
const book = await microlink.extract(
  'https://books.toscrape.com/catalogue/a-light-in-the-attic_1000/index.html',
  {
    genre: {
      selector: '.breadcrumb li:nth-child(3)',
      attr: 'text',
      type: ['enum', ['Poetry', 'Fiction']]
    },
    stock: {
      selector: '.product_main .instock',
      attr: 'text',
      type: ['range', { min: 0, max: 500 }]
    },
    upc: {
      selector: '.table tr:first-child td',
      attr: 'text',
      type: ['pattern', '^[a-z0-9]{16}$']
    },
    isbn: {
      selector: '.table tr:first-child td',
      attr: 'text',
      type: ['pattern', '^[0-9]{13}$']
    }
  }
)

console.log(book.genre, book.stock, book.upc, book.isbn)
// Poetry 22 a897fe39b1053632 null
```

The last rule asks for a 13-digit ISBN, and that cell holds a product code. The answer is `null`, not the wrong code.

`range` reads its text the way `number` does. Do not use it on a price such as `4.799 €`: it reads 4.799 and lets it through a limit of 2500. Use `price`, and compare the amount in your code.

## Sometimes the JSON is already there

Many pages arrive almost empty and then ask their own API for the content. [network](/docs/api/parameters/network) returns that API's answer.

The page of [serde](https://crates.io/crates/serde), a Rust package, loads its details that way. Give the page and a pattern for the call you want:

```js
const [response] = await microlink.network(
  'https://crates.io/crates/serde',
  'https://crates.io/api/v1/crates/serde?*'
)

const { name, repository, created_at } = response.body.crate

console.log(name, repository, created_at)
// serde https://github.com/serde-rs/serde 2014-12-05T20:20:39.487502Z
```

There is no selector to maintain here. A new design changes the HTML, not this call.

`network` needs an API key, and the free one works. It reads only the calls the page makes by itself. To find the call on your own page, follow the [page API guide](/docs/guides/data-extraction/page-api).

## When a language model is the better choice

Rules read what a page says in a known place. A model reads what a text means. Use one when:

- **The answer is not written down.** The tone of a review, the topic of an article, or a summary.
- **Every page is different.** Hundreds of sites with their own layout would need hundreds of rule sets.
- **The value is inside a sentence.** “We moved from Lisbon to Porto last spring” has the city you want, but no selector points at it.

The two work well together. Read the fields with rules, and send the model only the text it has to understand. The [Markdown API](/markdown) returns the page as text for that.

## What it costs

Each call is one request, whether it has one rule or twenty, and a browser or a proxy never costs more. Paid plans go from {ENTRY_RATE_USD} per 1,000 requests on {DEFAULT_PLAN.name} to {LOWEST_RATE_USD} on {TOP_PLAN.name}. Responses served from cache don't count against your quota.

A language model bills the text it reads, so a long page costs more than a short one. With rules, the length of the page does not change the price.

## Get started

- Try the rules on your own page in the [web scraping playground](/scraping).
- See every type and its options in the [type reference](/docs/sdk/methods/extract/type).
- Copy a full example: [product prices](/use-cases/scraping/product-prices), [a page's own API](/use-cases/scraping/page-api-data), [tables and lists](/use-cases/scraping/tables-and-lists), or [links and emails](/use-cases/scraping/links-and-emails).

The free plan has {FREE_PLAN_REQUESTS_PER_DAY} requests per day, no credit card required.
