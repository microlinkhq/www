---
title: 'type'
description: 'Validate and cast extracted values into specific data types like strings, numbers, images, or URLs with the Microlink SDK. Ensure data consistency and correctness for your API responses.'
---

import { SdkExample } from 'components/markdown/SdkExample'
import { Type, TypeContainer } from 'components/markdown/Type'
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

Type: <TypeContainer><Type children='<string>'/> | <Type children='<array>'/> | <Type children='<function>'/></TypeContainer><br/>
Default: <Type children="'auto'"/><br/>
Values: <TypeContainer><Type children="'audio'"/> | <Type children="'author'"/> | <Type children="'auto'"/> | <Type children="'boolean'"/> | <Type children="'date'"/> | <Type children="'description'"/> | <Type children="'email'"/> | <Type children="'enum'"/> | <Type children="'image'"/> | <Type children="'ip'"/> | <Type children="'lang'"/> | <Type children="'logo'"/> | <Type children="'number'"/> | <Type children="'object'"/> | <Type children="'pattern'"/> | <Type children="'phone'"/> | <Type children="'price'"/> | <Type children="'publisher'"/> | <Type children="'range'"/> | <Type children="'regexp'"/> | <Type children="'string'"/> | <Type children="'title'"/> | <Type children="'url'"/> | <Type children="'video'"/></TypeContainer>

It defines how the value extracted should be considered.

<SdkExample mqlCode={{
  url: 'https://books.toscrape.com/catalogue/a-light-in-the-attic_1000/index.html',
  meta: false,
  data: {
    name: {
      selector: '.product_main h1',
      attr: 'text',
      type: 'string'
    },
    price: {
      selector: '.product_main .price_color',
      attr: 'text',
      type: 'number'
    }
  }
}}>

```js
import createClient from 'microlink.io'

const microlink = createClient()

const book = slug =>
  microlink.extract(`https://books.toscrape.com/catalogue/${slug}/index.html`, {
    name: {
      selector: '.product_main h1',
      attr: 'text',
      type: 'string'
    },
    price: {
      selector: '.product_main .price_color',
      attr: 'text',
      type: 'number'
    }
  })

const bookSlug = 'a-light-in-the-attic_1000'
const { name, price } = await book(bookSlug)

console.log(`'${name}' costs ${price}`)
// => 'A Light in the Attic' costs 51.77
```

</SdkExample>

The data shape ensures that the extracted value will only be considered as valid when it's of the declared shape: a rule whose value doesn't match its `type` resolves to `null`, which is what lets [fallback rules](/docs/sdk/methods/extract#fallback-rules) move on to the next candidate.

Types with options go in an array, with the options second: `['range', { min: 10 }]`. `enum`, `range` and `pattern` always need them.

<UnknownType />

## Numbers and prices

<NumberType />

## Prices with currency

<SdkExample mqlCode={{
  url: 'https://books.toscrape.com/catalogue/a-light-in-the-attic_1000/index.html',
  meta: false,
  data: {
    price: {
      selector: '.product_main .price_color',
      attr: 'text',
      type: 'price'
    }
  }
}}>

```js
const { price } = await microlink.extract('https://books.toscrape.com/catalogue/a-light-in-the-attic_1000/index.html', {
  price: {
    selector: '.product_main .price_color',
    attr: 'text',
    type: 'price'
  }
})

console.log(price)
// => { amount: 51.77, currency: 'GBP', symbol: '£' }
```

</SdkExample>

<PriceType />

## Phone numbers

<SdkExample mqlCode={{
  url: 'https://web.mit.edu/contact/',
  meta: false,
  data: {
    phones: {
      selector: 'body',
      type: [
        'phone',
        {
          country: 'US'
        }
      ]
    }
  }
}}>

```js
const { phones } = await microlink.extract('https://web.mit.edu/contact/', {
  phones: {
    selector: 'body',
    type: ['phone', { country: 'US' }]
  }
})

console.log(phones)
// => ['+16172531000']
```

</SdkExample>

<PhoneType />

## Values from a list

<SdkExample mqlCode={{
  url: 'https://books.toscrape.com/catalogue/a-light-in-the-attic_1000/index.html',
  meta: false,
  data: {
    genre: {
      selector: '.breadcrumb li:nth-child(3)',
      attr: 'text',
      type: ['enum', ['Poetry', 'Fiction']]
    }
  }
}}>

```js
const { genre } = await microlink.extract('https://books.toscrape.com/catalogue/a-light-in-the-attic_1000/index.html', {
  genre: {
    selector: '.breadcrumb li:nth-child(3)',
    attr: 'text',
    type: ['enum', ['Poetry', 'Fiction']]
  }
})

console.log(genre)
// => 'Poetry'
```

</SdkExample>

<EnumType />

## Numbers in a range

<SdkExample mqlCode={{
  url: 'https://books.toscrape.com/catalogue/a-light-in-the-attic_1000/index.html',
  meta: false,
  data: {
    price: {
      selector: '.product_main .price_color',
      attr: 'text',
      type: [
        'range',
        {
          min: 10,
          max: 100
        }
      ]
    }
  }
}}>

```js
const { price } = await microlink.extract('https://books.toscrape.com/catalogue/a-light-in-the-attic_1000/index.html', {
  price: {
    selector: '.product_main .price_color',
    attr: 'text',
    type: ['range', { min: 10, max: 100 }]
  }
})

console.log(price)
// => 51.77
```

</SdkExample>

<RangeType />

## Text that matches a pattern

<SdkExample mqlCode={{
  url: 'https://books.toscrape.com/catalogue/a-light-in-the-attic_1000/index.html',
  meta: false,
  data: {
    upc: {
      selector: '.table tr:first-child td',
      attr: 'text',
      type: ['pattern', '^[a-z0-9]{16}$']
    }
  }
}}>

```js
const { upc } = await microlink.extract('https://books.toscrape.com/catalogue/a-light-in-the-attic_1000/index.html', {
  upc: {
    selector: '.table tr:first-child td',
    attr: 'text',
    type: ['pattern', '^[a-z0-9]{16}$']
  }
})

console.log(upc)
// => 'a897fe39b1053632'
```

</SdkExample>

<PatternType />

## Sale price or normal price

<SalePrice />

<SdkExample mqlCode={{
  url: 'https://askomdch.com/product/anchor-bracelet/',
  meta: false,
  data: {
    price: [
      {
        selector: '.summary .price',
        attr: 'text',
        type: 'price'
      },
      {
        selector: '.summary .price ins',
        attr: 'text',
        type: 'price'
      }
    ]
  }
}}>

```js
const { price } = await microlink.extract('https://askomdch.com/product/anchor-bracelet/', {
  price: [
    { selector: '.summary .price', attr: 'text', type: 'price' },
    { selector: '.summary .price ins', attr: 'text', type: 'price' }
  ]
})

console.log(price)
// => { amount: 10, currency: null, symbol: '$' }
```

</SdkExample>

## Media types

Media types do more than validate. <Type children="'image'"/>, <Type children="'video'"/>, <Type children="'audio'"/>, and <Type children="'logo'"/> resolve the value to an absolute URL and expand it into an asset object with `url`, `type`, `width`, `height`, `size`, and `size_pretty`, the same shape the normalized [data fields](/docs/api/getting-started/data-fields) use:

<SdkExample mqlCode={{
  url: 'https://www.youtube.com/watch?v=9P6rdqiybaw',
  meta: false,
  data: {
    cover: {
      selector: 'meta[property="og:image"]',
      attr: 'content',
      type: 'image'
    }
  }
}}>

```js
const { cover } = await microlink.extract('https://www.youtube.com/watch?v=9P6rdqiybaw', {
  cover: {
    selector: 'meta[property="og:image"]',
    attr: 'content',
    type: 'image'
  }
})

console.log(cover.width, cover.height, cover.size_pretty)
```

</SdkExample>

## Images without duplicates

A page often has the same image in several sizes. Add `dedupe` to the `image` type to keep only the largest:

<SdkExample mqlCode={{
  url: 'https://commons.wikimedia.org/wiki/File:Mona_Lisa.jpg',
  meta: false,
  data: {
    photos: {
      selectorAll: '.mw-thumbnail-link',
      attr: 'href',
      type: [
        'image',
        {
          dedupe: true
        }
      ]
    }
  }
}}>

```js
import createClient from 'microlink.io'

const microlink = createClient({ apiKey: process.env.MICROLINK_API_KEY })

const { photos } = await microlink.extract('https://commons.wikimedia.org/wiki/File:Mona_Lisa.jpg', {
  photos: {
    selectorAll: '.mw-thumbnail-link',
    attr: 'href',
    type: ['image', { dedupe: true }]
  }
})

console.log(photos)
// => ['https://upload.wikimedia.org/wikipedia/commons/6/6a/Mona_Lisa.jpg']
```

</SdkExample>

The page links to the same painting in six sizes, and the rule returns the largest.

<ImageDedupe />

## Your own function

When no type gives the value you want, set `type` to a function of your own:

<SdkExample mqlCode={{
  url: 'https://books.toscrape.com/catalogue/a-light-in-the-attic_1000/index.html',
  meta: false,
  data: {
    stock: {
      selector: '.product_main .availability',
      attr: 'text',
      type: 'text => Number(text.match(/[0-9]+/)[0])'
    }
  }
}}>

```js
import createClient from 'microlink.io'

const microlink = createClient({ apiKey: process.env.MICROLINK_API_KEY })

const { stock } = await microlink.extract(
  'https://books.toscrape.com/catalogue/a-light-in-the-attic_1000/index.html',
  {
    stock: {
      selector: '.product_main .availability',
      attr: 'text',
      type: text => Number(text.match(/[0-9]+/)[0])
    }
  }
)

console.log(stock)
// => 22
```

</SdkExample>

The page says “In stock (22 available)”, and the function returns the number. The SDK sends the code of the function to the API, so it cannot use variables from outside it.

<OwnFunctionType />

`extract` returns only `data`. To read why a function failed, send the same rules with `request`, which returns the [warnings](/docs/api/basics/format#warnings) next to `data`. Here the function reads the title of the book, which has no number:

<SdkExample mqlCode={{
  url: 'https://books.toscrape.com/catalogue/a-light-in-the-attic_1000/index.html',
  data: {
    stock: {
      selector: '.product_main h1',
      attr: 'text',
      type: 'text => Number(text.match(/[0-9]+/)[0])'
    }
  },
  meta: false
}}>

```js
const { data, warnings } = await microlink.request(
  'https://books.toscrape.com/catalogue/a-light-in-the-attic_1000/index.html',
  {
    data: {
      stock: {
        selector: '.product_main h1',
        attr: 'text',
        type: text => Number(text.match(/[0-9]+/)[0])
      }
    },
    meta: false
  }
)

console.log(data.stock)
// => null

console.log(warnings)
// => { 'data.stock.type': "TypeError: Cannot read properties of null (reading '0')" }
```

</SdkExample>

When no function fails, `warnings` is `undefined`.
