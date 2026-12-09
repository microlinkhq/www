---
title: 'markdown › chunk'
description: 'Split the Markdown of any URL into token-counted chunks under their headings, ready to embed for RAG and semantic search.'
---

import { MultiCodeEditorInteractive } from 'components/markdown/MultiCodeEditorInteractive'
import { Type, TypeContainer } from 'components/markdown/Type'

Type: <TypeContainer><Type children='<boolean>'/> | <Type children='<object>'/></TypeContainer><br/>
Default: <Type children='false'/>

It splits the [markdown](/docs/api/parameters/markdown) over the target [url](/docs/api/parameters/url) into a list of chunks, ready to embed, instead of one string.

<MultiCodeEditorInteractive mqlCode={{ url: 'https://docs.stripe.com/api', markdown: { selector: 'main', chunk: true }, meta: false }} />

```json
{
  "data": {
    "markdown": [
      {
        "text": "The Stripe API is organized around [REST](https://en.wikipedia.org/wiki/Representational_State_Transfer). ...",
        "tokens": 278,
        "headings": []
      },
      {
        "text": "## Just getting started?\n\nCheck out our [development quickstart](https://docs.stripe.com/get-started/development-environment) guide.",
        "tokens": 29,
        "headings": ["Just getting started?"]
      }
    ]
  },
  "status": "success"
}
```

Each chunk has:

- `text`: a piece of the Markdown, copied as is, except that a run of more than 64 spaces, tabs, or other whitespace within a line is shortened to 64, a code block keeps at most 8 blank lines in a row, and every line ends with `\n`.
- `tokens`: the exact number of tokens in `text`, counted with the `o200k_base` tokenizer used by OpenAI models such as GPT-4o.
- `headings`: the headings the chunk sits under, from the top level down, such as `["Install", "macOS"]`, as plain text, cut to 200 characters each, and shorter on a page with many small sections. It is empty for text before the first heading, and an empty heading, such as `##` alone, is `""`.

## How the Markdown is split

A chunk never spans two headings, including headings inside lists and block quotes. Within one heading, paragraphs, lists, code blocks, and tables are kept whole. One that alone is over the budget is split: prose at sentence ends, code and tables at line ends, then between words. A run with no space that is over 2048 bytes, such as a long row of dashes, is split every 2048 bytes.

## Chunk size and overlap

`chunk: true` uses 512 tokens per chunk with 64 of overlap. Pass an object to change them:

- `tokens` (default <Type children='512'/>): the most tokens a chunk can have, from <Type children='256'/> to <Type children='8192'/>.
- `overlap` (default <Type children='64'/>): up to this many tokens from the end of a chunk open the next chunk under the same heading, from <Type children='0'/> to <Type children='1024'/> and at most half of `tokens`.

<MultiCodeEditorInteractive mqlCode={{ url: 'https://docs.stripe.com/api', markdown: { selector: 'main', chunk: { tokens: 1024, overlap: 128 } }, meta: false }} />

Values out of these ranges fail with [EINVALDATA](/docs/api/basics/error-codes#einvaldata).

## With other options

- Chunks leave out the table of contents, so [toc](/docs/api/parameters/markdown/toc) `true` with `chunk` fails with [EINVALDATA](/docs/api/basics/error-codes#einvaldata).
- With [selectorAll](/docs/api/parameters/markdown/selectorAll), the field is a list with one list of chunks per element.
- A [selector](/docs/api/parameters/markdown/selector) that matches nothing returns an empty list.
- With [embed](/docs/api/parameters/embed), `embed=markdown` answers the list as JSON.
