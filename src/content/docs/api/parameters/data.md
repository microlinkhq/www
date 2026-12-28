---
title: 'data'
description: 'Define custom data extraction rules using CSS selectors. Extract specific content like prices, reviews, or any structured data from any URL, through the API or the SDK.'
---

import { MultiCodeEditorInteractive } from 'components/markdown/MultiCodeEditorInteractive'
import { Figcaption } from 'components/markdown/Figcaption'
import { Type } from 'components/markdown/Type'
import EnumType from 'content/fragments/enum-type.md'
import ImageDedupe from 'content/fragments/image-dedupe.md'
import NumberType from 'content/fragments/number-type.md'
import OwnFunctionType from 'content/fragments/own-function-type.md'
import PatternType from 'content/fragments/pattern-type.md'
import PhoneType from 'content/fragments/phone-type.md'
import PriceType from 'content/fragments/price-type.md'
import RangeType from 'content/fragments/range-type.md'
import SalePrice from 'content/fragments/sale-price.md'
import UnknownType from 'content/fragments/unknown-type.md'

Type: <Type children='<object>'/>

It enables specific data extraction over the target [url](/docs/api/parameters/url), turning Microlink API into a powerful web scraping tool.

<MultiCodeEditorInteractive 
  mqlCode={{
    url: 'https://kikobeats.com',
    data: {
    avatar: {
      selector: '#avatar',
      type: 'image',
      attr: 'src'
    }
  }
  }} 
/>

<Figcaption children="A rule targets elements with a CSS selector; a top-level rule without one reads the whole page, serialized by attr." />

## Response structure

The extracted data will be part of the `data` payload in the response:

```json
{
  "data": {
    "avatar": {
      "url": "https://d33wubrfki0l68.cloudfront.net/ad0e96f5e30e3c65b7ff31e5a637fea070356f0b/eaa58/images/avatar.jpg",
      "width": 500,
      "height": 500,
      "type": "jpg",
      "size": 53310,
      "size_pretty": "53.3 kB"
    }
  },
  "status": "success"
}
```

Each rule name becomes a key under `data`, so it can't be `prototype` or a name every JavaScript object inherits, such as `constructor`, `toString` or `valueOf`. This applies to nested rules too. Rename the rule, for example `ctor` instead of `constructor`.

A rule named after an inherited property, other than `__proto__`, fails the request. This is the same in a JSON `data` query parameter and in dot notation, such as `data.constructor.selector=p`, which is what the [SDK](/docs/sdk/getting-started/overview) sends. For `constructor`, the response is [EINVALQUERY](/docs/api/basics/error-codes#einvalquery):

```json
{
  "status": "fail",
  "code": "EINVALQUERY",
  "more": "https://microlink.io/einvalquery",
  "message": "The request has been not processed. See the errors above to know why.",
  "data": {
    "data.constructor": "The `data.constructor` query parameter is a name every object inherits, so no rule can answer under it. Rename the rule."
  }
}
```

Don't use `prototype` or `__proto__` either. The API can drop a rule with one of these names and still answer with a success.

## Rule properties

Each data rule accepts the following properties:

| Property | Type | Description |
|----------|------|-------------|
| [selector](/docs/sdk/methods/extract/selector) | `string` | CSS selector to target the element |
| [selectorAll](/docs/sdk/methods/extract/selectorAll) | `string` | CSS selector to target multiple elements |
| [attr](/docs/sdk/methods/extract/attr) | `string` | HTML attribute to extract (e.g., `href`, `src`) |
| [type](/docs/sdk/methods/extract/type) | `string` or `array` | Data type for validation (`string`, `number`, `price`, `phone`, `date`, `image`, `url`, etc.). An array adds options, such as `['range', { min: 10 }]`. It can also be [a function of your own](#your-own-function) |
| [evaluate](/docs/sdk/methods/extract/evaluate) | `function` | JavaScript function to transform the extracted value |

A rule with `evaluate` needs an [API key](/docs/api/basics/authentication), and the free one works. Without one, the request fails with [EEVALUATE](/docs/api/basics/error-codes#eevaluate) before anything runs.

<UnknownType />

## Numbers and prices

Set `type` to `number` to get a price as a number:

<MultiCodeEditorInteractive
  mqlCode={{
    url: 'https://books.toscrape.com/catalogue/a-light-in-the-attic_1000/index.html',
    data: {
      price: {
        selector: '.product_main .price_color',
        attr: 'text',
        type: 'number'
      }
    },
    meta: false
  }}
/>

<Figcaption children="The page shows £51.77, and the rule returns 51.77." />

<NumberType />

## Prices with currency

Set `type` to `price` to get the currency next to the amount:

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

```json
{
  "price": {
    "amount": 51.77,
    "currency": "GBP",
    "symbol": "£"
  }
}
```

<PriceType />

## Phone numbers

Set `type` to `phone` to get the phone numbers of a page:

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

```json
{
  "phones": ["+16172531000"]
}
```

<PhoneType />

## Values from a list

Set `type` to `enum` with a list of texts to accept only those:

<MultiCodeEditorInteractive
  mqlCode={{
    url: 'https://books.toscrape.com/catalogue/a-light-in-the-attic_1000/index.html',
    data: {
      genre: {
        selector: '.breadcrumb li:nth-child(3)',
        attr: 'text',
        type: ['enum', ['Poetry', 'Fiction']]
      }
    },
    meta: false
  }}
/>

<Figcaption children="The page shows Poetry, which is on the list, so the rule returns it." />

<EnumType />

## Numbers in a range

Set `type` to `range` with `min`, `max` or both to accept only the numbers between them:

<MultiCodeEditorInteractive
  mqlCode={{
    url: 'https://books.toscrape.com/catalogue/a-light-in-the-attic_1000/index.html',
    data: {
      price: {
        selector: '.product_main .price_color',
        attr: 'text',
        type: ['range', { min: 10, max: 100 }]
      }
    },
    meta: false
  }}
/>

<Figcaption children="The page shows £51.77, and the rule returns 51.77. With a max of 50, it returns null." />

<RangeType />

## Text that matches a pattern

Set `type` to `pattern` with a regular expression to accept only the text it matches:

<MultiCodeEditorInteractive
  mqlCode={{
    url: 'https://books.toscrape.com/catalogue/a-light-in-the-attic_1000/index.html',
    data: {
      upc: {
        selector: '.table tr:first-child td',
        attr: 'text',
        type: ['pattern', '^[a-z0-9]{16}$']
      }
    },
    meta: false
  }}
/>

<Figcaption children="The product code has 16 letters and digits, so the rule returns a897fe39b1053632." />

<PatternType />

## Images without duplicates

A page often has the same image in several sizes. Set `type` to `image` with `dedupe` to keep only the largest:

<MultiCodeEditorInteractive
  mqlCode={{
    url: 'https://commons.wikimedia.org/wiki/File:Mona_Lisa.jpg',
    data: {
      photos: {
        selectorAll: '.mw-thumbnail-link',
        attr: 'href',
        type: ['image', { dedupe: true }]
      }
    },
    meta: false
  }}
/>

The page links to the same painting in six sizes, from 250 to 2835 pixels wide, and the rule returns the largest:

```json
{
  "photos": [
    "https://upload.wikimedia.org/wikipedia/commons/6/6a/Mona_Lisa.jpg"
  ]
}
```

<ImageDedupe />

## Your own function

When no type gives the value you want, set `type` to a function of your own:

<MultiCodeEditorInteractive
  mqlCode={{
    url: 'https://books.toscrape.com/catalogue/a-light-in-the-attic_1000/index.html',
    data: {
      stock: {
        selector: '.product_main .availability',
        attr: 'text',
        type: 'text => Number(text.match(/[0-9]+/)[0])'
      }
    },
    meta: false
  }}
/>

The page says “In stock (22 available)”, and the function returns the number:

```json
{
  "stock": 22
}
```

In nested rules, set the function on the field it converts. This one turns the class `star-rating Three` into `3`:

<MultiCodeEditorInteractive
  mqlCode={{
    url: 'https://books.toscrape.com',
    data: {
      books: {
        selectorAll: '.product_pod',
        attr: {
          title: { selector: 'h3 a', attr: 'title' },
          stars: {
            selector: '.star-rating',
            attr: 'class',
            type: "name => ['One', 'Two', 'Three', 'Four', 'Five'].indexOf(name.split(' ')[1]) + 1"
          }
        }
      }
    },
    meta: false
  }}
/>

`data.books` has one object per book, and this is the first:

```json
{
  "stars": 3,
  "title": "A Light in the Attic"
}
```

<OwnFunctionType />

A function that fails does not fail the request. The response says why in `warnings`, next to `data`, with one message per field. This is the answer when the first function reads the title of the book, which has no number:

```json
{
  "status": "success",
  "data": {
    "stock": null
  },
  "warnings": {
    "data.stock.type": "TypeError: Cannot read properties of null (reading '0')"
  }
}
```

## Extracting multiple fields

You can extract multiple data fields in a single request:

<MultiCodeEditorInteractive 
  mqlCode={{
    url: 'https://news.ycombinator.com',
    data: {
    headline: { selector: '.titleline > a', attr: 'text' },
    link: { selector: '.titleline > a', attr: 'href', type: 'url' },
    score: { selector: '.score', attr: 'text' }
  }
  }} 
/>

<Figcaption children="Extract title, link, and score from Hacker News." />

## Extracting collections

Use [selectorAll](/docs/sdk/methods/extract/selectorAll) to extract multiple matching elements as an array:

<MultiCodeEditorInteractive 
  mqlCode={{
    url: 'https://news.ycombinator.com',
    data: {
    stories: { 
      selectorAll: '.titleline > a', 
      attr: 'text' 
    }
  }
  }} 
/>

<Figcaption children="Extract all story titles as an array." />

## Nested data extraction

For complex DOM structures, use [nested rules](/docs/sdk/methods/extract/attr#nested-rules) to organize your data hierarchically:

<MultiCodeEditorInteractive
  mqlCode={{
    url: 'https://news.ycombinator.com',
    data: {
      stories: {
        selectorAll: '.athing',
        attr: {
          title: { selector: '.titleline > a', attr: 'text' },
          href: { selector: '.titleline > a', attr: 'href' }
        }
      }
    }
  }}
/>

<Figcaption children="Nested rules let each matched item return a structured object instead of a single value." />

A nested rule without a `selector` or `selectorAll` reads the element its parent matched:

<MultiCodeEditorInteractive
  mqlCode={{
    url: 'https://quotes.toscrape.com',
    data: {
      links: {
        selectorAll: '.tag-item a',
        attr: {
          href: { attr: 'href', type: 'url' },
          text: { attr: 'text' }
        }
      }
    },
    meta: false
  }}
/>

`data.links` has one object per link, and this is the first:

```json
{
  "href": "https://quotes.toscrape.com/tag/love/",
  "text": "love"
}
```

Setting `selector` to `:scope` in a nested rule still works and gives the same result.

## Fallback values

Define [fallback rules](/docs/sdk/methods/extract#fallback-rules) to ensure data extraction succeeds even when the primary selector fails:

<MultiCodeEditorInteractive 
  mqlCode={{
    url: 'https://microlink.io',
    data: {
    title: [
      { selector: 'meta[property="og:title"]', attr: 'content' },
      { selector: 'title', attr: 'text' },
      { selector: 'h1', attr: 'text' }
    ]
  }
  }} 
/>

<Figcaption children="Try multiple selectors in order until one succeeds." />

### Sale price or normal price

<SalePrice />

<MultiCodeEditorInteractive
  mqlCode={{
    url: 'https://askomdch.com/product/anchor-bracelet/',
    data: {
      price: [
        { selector: '.summary .price', attr: 'text', type: 'price' },
        { selector: '.summary .price ins', attr: 'text', type: 'price' }
      ]
    },
    meta: false
  }}
/>

```json
{
  "price": {
    "amount": 10,
    "currency": null,
    "symbol": "$"
  }
}
```

See [extract](/docs/sdk/methods/extract) in the SDK docs to learn more about defining data extraction rules.
