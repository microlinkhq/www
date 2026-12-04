---
title: 'markdown'
description: 'Convert any URL into Markdown with one query parameter. A shorthand for the data rule that serializes the page as Markdown, with options to scope and trim the output.'
---

import { MultiCodeEditorInteractive } from 'components/markdown/MultiCodeEditorInteractive'
import { Figcaption } from 'components/markdown/Figcaption'
import { Type, TypeContainer } from 'components/markdown/Type'

Type: <TypeContainer><Type children='<boolean>'/> | <Type children='<object>'/></TypeContainer><br/>
Default: <Type children='false'/>

It converts the target [url](/docs/api/parameters/url) into Markdown.

<MultiCodeEditorInteractive mqlCode={{ url: 'https://example.com', markdown: true, meta: false }} />

<Figcaption>Read the converted page from <code>data.markdown</code>.</Figcaption>

When it's enabled, a new `markdown` data field will be part of the response payload.

```json
{
  "data": {
    "markdown": "# Example Domain\n\nThis domain is for use in documentation examples..."
  },
  "status": "success"
}
```

`markdown=true` is a shorthand for a [data](/docs/api/parameters/data) rule. The API expands it to `data.markdown.attr=markdown` before it reads anything else, so both forms return the same response and share one cache key.

## Return Markdown directly

Add [embed](/docs/api/parameters/embed) with `markdown` to get the Markdown itself as the response body, with a `text/markdown` content type, instead of JSON:

<MultiCodeEditorInteractive mqlCode={{ url: 'https://docs.stripe.com/api', markdown: true, meta: false, embed: 'markdown' }} />

The same request as a raw URL:

```bash
https://api.microlink.io?url=https://docs.stripe.com/api&markdown=true&meta=false&embed=markdown
```

## Metadata

`markdown` does not turn [meta](/docs/api/parameters/meta) off. Without `meta=false`, the response also carries the normalized metadata fields (title, description, image, and the rest), which takes longer to compute. With `embed=markdown`, those fields open the Markdown body as YAML frontmatter. Set `meta=false` when you only need the Markdown.

## Options

Pass options instead of `true` to scope and trim the conversion. Options switch the shorthand on by themselves, so `markdown=true` is not needed next to them.

- `selector`: a CSS [selector](/docs/sdk/methods/extract/selector) for the element to convert, such as `main` or `article`. Without it, the whole page is converted.
- `selectorAll`: a CSS [selectorAll](/docs/sdk/methods/extract/selectorAll) that converts every matching element and returns a list.
- `exclude`: a CSS selector, or a list of up to 50, for elements to remove before conversion, such as cookie banners or feedback widgets. When the rule has a `selector`, write `exclude` relative to the selected element.
- `toc`: `false` skips the table of contents that opens a page with headings.
- `images`: `false` removes images.
- `links`: `false` keeps the text of each link and drops its URL.

<MultiCodeEditorInteractive
  height={300}
  mqlCode={{
    url: 'https://docs.stripe.com/api',
    markdown: {
      selector: 'main',
      exclude: ['nav', 'footer'],
      toc: false,
      images: false,
      links: false
    },
    meta: false,
    embed: 'markdown'
  }}
/>

The same request as a raw URL:

```bash
https://api.microlink.io?url=https://docs.stripe.com/api&markdown.selector=main&markdown.exclude=nav,footer&markdown.toc=false&markdown.images=false&markdown.links=false&meta=false&embed=markdown
```

An option value the rule does not accept, such as `markdown.toc=maybe`, answers [EINVALDATA](/docs/api/basics/error-codes#einvaldata), the same as it does on the data rule. Read [URL to Markdown](/docs/guides/content-conversion/url-to-markdown) for more on each option.

## Errors

The API answers [EINVALQUERY](/docs/api/basics/error-codes#einvalquery) when:

- The value is not `true`, `false`, or options, as in `markdown=yes`.
- An option is not one of the six above, as in `markdown.attr=text`.
- The request also has a `data.markdown` rule. Use the shorthand or the data rule, not both. Data rules with other names, such as `data.title`, are fine next to it.

## Other values

`markdown=false` adds nothing to the request.

When the request has a [function](/docs/api/parameters/function), `markdown` is not expanded: it reaches the function as one of its arguments.

[text](/docs/api/parameters/text) is the shorthand for plain text. There is no `html` shorthand. To get the page as HTML, use the data rule `data.html.attr=html`, described in [URL to HTML](/docs/guides/content-conversion/url-to-html).
