---
title: 'Introducing new data types'
subtitle: 'Prices, phone numbers and checked values, straight from the page'
description: 'Five new types for Microlink data rules: price with its currency, phone in international format, and enum, range and pattern to check a value before you use it.'
authors:
  - kiko
date: '2026-12-27'
---

import { MultiCodeEditorInteractive } from 'components/markdown/MultiCodeEditorInteractive'

Starting today, [data rules](/docs/api/parameters/data) have five new types:

- [Price](/docs/api/parameters/data#prices-with-currency) returns the amount, the currency and the symbol.
- [Phone](/docs/api/parameters/data#phone-numbers) finds the phone numbers in an element and returns them in international format.
- [Enum](/docs/api/parameters/data#values-from-a-list) accepts only the texts on your list.
- [Range](/docs/api/parameters/data#numbers-in-a-range) accepts only the numbers between a minimum and a maximum.
- [Pattern](/docs/api/parameters/data#text-that-matches-a-pattern) accepts only the text that matches a regular expression.

Set one as the type of a rule, and the API returns the value ready to use, or null when it does not fit.

<MultiCodeEditorInteractive
  mqlCode={{
    url: 'https://books.toscrape.com/catalogue/a-light-in-the-attic_1000/index.html',
    data: {
      price: {
        selector: '.product_main .price_color',
        attr: 'text',
        type: 'price'
      }
    },
    meta: false
  }}
/>

**TL;DR**

- **A value that does not fit returns null**, so you can check it before you use it.
- A null also moves on to the next rule when a field has several.
- The price type reads US and European formats: 1.299 € is 1299 euros.
- Phone numbers come back as a list without duplicates.
- The new types work on every plan.

## A price comes with its currency

A price used to come back as a number, and the currency was up to you.

Now the price type returns both. For the book above, the answer is:

```json
{
  "price": {
    "amount": 51.77,
    "currency": "GBP",
    "symbol": "£"
  }
}
```

It reads US and European formats:

| Text | Amount | Currency |
| --- | --- | --- |
| £51.77 | 51.77 | GBP |
| 1.234,56 € | 1234.56 | EUR |
| 1.299 € | 1299 | EUR |
| $20 | 20 | null |

Several countries use the $ symbol, so on its own it has no currency. A text with two different prices, such as $10 - $20, returns null.

## Phone numbers in one format

Point the phone type at a part of the page, or at all of it. It reads the visible text and the phone links, and returns a list without duplicates:

<MultiCodeEditorInteractive
  mqlCode={{
    url: 'https://web.mit.edu/contact/',
    data: {
      phones: {
        selector: 'body',
        type: ['phone', { country: 'US' }]
      }
    },
    meta: false
  }}
/>

The country option also finds local numbers, such as (617) 253-1000. It takes one country code, or up to 5 in order of priority. Without it, you get only the numbers that already have one.

## Check a value before you use it

A site changes its design, and your selector now matches something else. The wrong text goes into your database, and nothing fails.

Enum, range and pattern stop it. You say what a good value looks like, and anything else is null:

<MultiCodeEditorInteractive
  mqlCode={{
    url: 'https://books.toscrape.com/catalogue/a-light-in-the-attic_1000/index.html',
    data: {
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
      }
    },
    meta: false
  }}
/>

Change the list to Fiction and Travel, and the genre is null.

A null also moves on to the next rule when a field has [fallback rules](/docs/sdk/methods/extract#fallback-rules), so you can try a second selector in the same request.

## Get started

Paste this into your agent. It connects Microlink, then reads a price and the stock:

```text
Set up Microlink from microlink.io/integrations

Then, get the price with its currency, and the stock as a number from 0 to 500, from https://books.toscrape.com/catalogue/a-light-in-the-attic_1000/index.html
```

- [Connect your agent](/integrations) has the steps for Claude, ChatGPT, Gemini and other MCP clients.
- The [type reference](/docs/sdk/methods/extract/type) has every type, its options and what it returns. Give it to your agent when it writes the rules.

If your agent writes code, ask it to install the latest [SDK](/docs/sdk/getting-started/overview):

```bash
npm install microlink.io@latest
```

The new types work on every plan, and on the free endpoint without an API key.
