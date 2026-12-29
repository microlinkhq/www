---
title: attr
description: 'Extract HTML attributes, text, inner HTML, Markdown, or JSON from any URL with the attr primitive of extract in the Microlink SDK, and nest rules under it to build objects.'
---

import { SdkExample } from 'components/markdown/SdkExample'
import { Type, TypeContainer } from 'components/markdown/Type'
import { Link } from 'components/elements/Link'

Type: <TypeContainer><Type children='<string>'/> | <Type children='<string[]>'/></TypeContainer><br/>
Default: <Type children="'html'"/><br/>
Values: <TypeContainer><Type><Link href="https://developer.mozilla.org/en-US/docs/Web/API/Element/tagName">tagName</Link></Type> | <Type><Link href="https://developer.mozilla.org/en-US/docs/Web/API/Node/nodeName">nodeName</Link></Type> | <Type children="'html'"/> | <Type children="'outerHTML'"/> | <Type children="'text'"/> | <Type children="'markdown'"/> | <Type children="'json'"/> | <Type children="'val'"/></TypeContainer>

It specifies how the value should be extracted from the matched [selector](/docs/sdk/methods/extract/selector):

<SdkExample mqlCode={{
  url: 'https://github.com/kikobeats',
  meta: false,
  data: {
    avatar: {
      selector: 'meta[property="og:image"]:not([content=""])',
      attr: 'content',
      type: 'image'
    }
  }
}}>

```js
import createClient from 'microlink.io'

const microlink = createClient()

const github = username =>
  microlink.extract(`https://github.com/${username}`, {
    avatar: {
      selector: 'meta[property="og:image"]:not([content=""])',
      attr: 'content',
      type: 'image'
    }
  })

const username = 'kikobeats'
const { avatar } = await github(username)

console.log(`GitHub avatar for @${username}: ${avatar.url} (${avatar.size_pretty})`)
```

</SdkExample>

Any [HTML attribute](https://developer.mozilla.org/en-US/docs/Web/HTML/Attributes) is supported, plus the following special cases:

- <Type children="'html'"/>: Get the inner HTML content of the matched selector.
- <Type children="'outerHTML'"/>: Get the outer HTML of the matched selector, including the element itself.
- <Type children="'text'"/>: Returns the combined text content, including its descendants, by removing leading, trailing, and repeated whitespace.
- <Type children="'markdown'"/>: Converts the HTML content into Markdown, preserving headings, links, and formatting.
- <Type children="'json'"/>: Parses the page body as JSON and returns structured data. Whole-page only: do not combine it with `selector`. See <Link href='/docs/guides/data-extraction/defining-rules#extract-json' children='Extract JSON' /> in the Data extraction guide.
- <Type children="'val'"/>: Get the current value of the matched selector, oriented for select or input fields.

## Whole-page serialization

When a top-level rule omits [selector](/docs/sdk/methods/extract/selector) and [selectorAll](/docs/sdk/methods/extract/selectorAll), `attr` operates on the entire page. This is useful for serializing a full page into a new output format:

<SdkExample mqlCode={{
  url: 'https://example.com',
  meta: false,
  data: {
    content: {
      attr: 'markdown'
    }
  }
}}>

```js
const { content } = await microlink.extract('https://example.com', {
  content: {
    attr: 'markdown'
  }
})

console.log(content)
// => 'This domain is for use in documentation examples without needing permission…'
```

</SdkExample>

The [markdown](/docs/sdk/methods/markdown), [html](/docs/sdk/methods/html), and [text](/docs/sdk/methods/text) methods are shortcuts over exactly this rule.

You can also scope the conversion to a specific element by combining `selector` with `attr`:

<SdkExample mqlCode={{
  url: 'https://overreacted.io/a-social-filesystem/',
  meta: false,
  data: {
    article: {
      selector: 'article',
      attr: 'markdown'
    }
  }
}}>

```js
const { article } = await microlink.extract('https://overreacted.io/a-social-filesystem/', {
  article: {
    selector: 'article',
    attr: 'markdown'
  }
})

console.log(article)
// => '## Table of Contents\n\n- [Why Files Are Awesome](#why-files-are-awesome…'
```

</SdkExample>

A `markdown` rule also takes `exclude`, `toc`, `images` and `links` to trim the output. See <Link href='/docs/guides/content-conversion/url-to-markdown#trim-the-markdown' children='URL to Markdown' /> for what each one does:

<SdkExample mqlCode={{
  url: 'https://overreacted.io/a-social-filesystem/',
  meta: false,
  data: {
    article: {
      selector: 'article',
      attr: 'markdown',
      exclude: 'pre',
      toc: false,
      images: false,
      links: false
    }
  }
}}>

```js
const { article } = await microlink.extract('https://overreacted.io/a-social-filesystem/', {
  article: {
    selector: 'article',
    attr: 'markdown',
    exclude: 'pre',
    toc: false,
    images: false,
    links: false
  }
})
```

</SdkExample>

For JSON endpoints, use `attr: 'json'` to parse the response body as structured data:

<SdkExample mqlCode={{
  url: 'https://pokeapi.co/api/v2/pokemon',
  meta: false,
  data: {
    content: {
      attr: 'json'
    }
  }
}}>

```js
const { content } = await microlink.extract('https://pokeapi.co/api/v2/pokemon', {
  content: {
    attr: 'json'
  }
})

console.log(content)
// => { count: 1351, next: '…', results: [ … ] }
```

</SdkExample>

`json` is whole-page only: it cannot be combined with `selector`. See <Link href='/docs/guides/data-extraction/defining-rules#extract-json' children='Extract JSON' /> for the full walkthrough.

## Nested rules

An object under `attr` maps a data structure over the same property key. Each nested rule is evaluated relative to the element matched by the parent `selector`, and the result is an object with one key per nested rule:

<SdkExample mqlCode={{
  url: 'https://github.com/jsumners',
  meta: false,
  data: {
    stats: {
      selector: '.application-main',
      attr: {
        followers: {
          selector: '.js-profile-editable-area a[href*="tab=followers"] span',
          type: 'number'
        },
        following: {
          selector: '.js-profile-editable-area a[href*="tab=following"] span',
          type: 'number'
        },
        stars: {
          selector: '.js-responsive-underlinenav a[data-tab-item="stars"] span',
          type: 'number'
        }
      }
    }
  }
}}>

```js
const github = username =>
  microlink.extract(`https://github.com/${username}`, {
    stats: {
      selector: '.application-main',
      attr: {
        followers: {
          selector: '.js-profile-editable-area a[href*="tab=followers"] span',
          type: 'number'
        },
        following: {
          selector: '.js-profile-editable-area a[href*="tab=following"] span',
          type: 'number'
        },
        stars: {
          selector: '.js-responsive-underlinenav a[data-tab-item="stars"] span',
          type: 'number'
        }
      }
    }
  })

const username = 'jsumners'
const { stats } = await github(username)

console.log(`GitHub stats for @${username}:`, stats)
// => { followers: 417, following: 33, stars: 468 }
```

</SdkExample>

The same structure applies to every item of a list when the parent uses [selectorAll](/docs/sdk/methods/extract/selectorAll), which is how you turn repeated markup into an array of objects:

<SdkExample mqlCode={{
  url: 'https://news.ycombinator.com',
  meta: false,
  data: {
    stories: {
      selectorAll: '.athing',
      attr: {
        title: {
          selector: '.titleline > a',
          attr: 'text'
        },
        url: {
          selector: '.titleline > a',
          attr: 'href',
          type: 'url'
        }
      }
    }
  }
}}>

```js
const { stories } = await microlink.extract('https://news.ycombinator.com', {
  stories: {
    selectorAll: '.athing',
    attr: {
      title: { selector: '.titleline > a', attr: 'text' },
      url: { selector: '.titleline > a', attr: 'href', type: 'url' }
    }
  }
})

console.log(stories[0]) // => { title: '…', url: 'https://…' }
```

</SdkExample>

A nested rule without a `selector` or `selectorAll` reads the element its parent matched. Use it when the values are on that element, such as the address and the text of a link:

<SdkExample mqlCode={{
  url: 'https://quotes.toscrape.com',
  meta: false,
  data: {
    links: {
      selectorAll: '.tag-item a',
      attr: {
        href: {
          attr: 'href',
          type: 'url'
        },
        text: {
          attr: 'text'
        }
      }
    }
  }
}}>

```js
const { links } = await microlink.extract('https://quotes.toscrape.com', {
  links: {
    selectorAll: '.tag-item a',
    attr: {
      href: { attr: 'href', type: 'url' },
      text: { attr: 'text' }
    }
  }
})

console.log(links[0])
// => { href: 'https://quotes.toscrape.com/tag/love/', text: 'love' }
```

</SdkExample>

Setting `selector: ':scope'` in a nested rule still works and gives the same result.

Nested rules can nest again, so a parent rule can describe a whole section of a page as one JSON document.

A nested field also takes an array of [fallback rules](/docs/sdk/methods/extract#fallback-rules), as a top-level field does. The first rule that yields a value wins:

<SdkExample mqlCode={{
  url: 'https://example.com',
  meta: false,
  data: {
    article: {
      selector: 'body',
      attr: {
        summary: [
          {
            selector: 'p.summary',
            attr: 'text'
          },
          {
            selector: 'p',
            attr: 'text'
          }
        ]
      }
    }
  }
}}>

```js
const { article } = await microlink.extract('https://example.com', {
  article: {
    selector: 'body',
    attr: {
      summary: [
        { selector: 'p.summary', attr: 'text' },
        { selector: 'p', attr: 'text' }
      ]
    }
  }
})

console.log(article)
// => { summary: 'This domain is for use in documentation examples without needing permission…' }
```

</SdkExample>

A list in a nested `selector` or `selectorAll` falls back the same way, as one rule per selector. A request whose nested selector lists expand into more than 500 rules fails with [EINVALQUERY](/docs/api/basics/error-codes#einvalquery), and a list inside a list counts once for each copy of its parent.

A nested rule with `attr: 'markdown'` takes the same <Link href='/docs/guides/content-conversion/url-to-markdown' children='Markdown options' /> as a top-level one: `exclude`, `toc`, `images`, `links` and `chunk`. In a list of fallback rules, one that fails to render hands over to the next rule.

## Fallback values

Multiple `attr` values use the same [fallback](/docs/sdk/methods/extract#fallback-rules) form: the first attribute that resolves a value is used.
