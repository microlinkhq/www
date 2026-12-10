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

- `text`: a piece of the Markdown, copied as is. Within a line, runs of more than 64 whitespace characters are shortened to 64, code blocks keep at most 8 blank lines in a row, and every line break is a plain line feed.
- `tokens`: the exact token count of the text, using the o200k_base tokenizer of OpenAI models such as GPT-4o.
- `headings`: the headings the chunk sits under, from the top level down, as plain text. Each one is cut to 200 characters, or less on a page with many small sections. The list is empty for text before the first heading, and a heading with no text, such as `##` alone, is an empty string.

## How the Markdown is split

A chunk never spans two headings, including headings inside lists and block quotes. Within one heading, paragraphs, lists, code blocks, and tables are kept whole. One that alone is over the budget is split: prose at sentence ends, code and tables at line ends, then between words. A run with no space that is over 2048 bytes, such as a long row of dashes, is split every 2048 bytes.

## Chunk size and overlap

By default, a chunk has up to 512 tokens, with 64 tokens of overlap. Pass an object to change them:

- `tokens` (default <Type children='512'/>): the most tokens a chunk can have, from <Type children='256'/> to <Type children='8192'/>.
- `overlap` (default <Type children='64'/>): how many tokens from the end of a chunk are repeated at the start of the next one under the same heading, from <Type children='0'/> to <Type children='1024'/>, and at most half of the chunk size.

<MultiCodeEditorInteractive mqlCode={{ url: 'https://docs.stripe.com/api', markdown: { selector: 'main', chunk: { tokens: 1024, overlap: 128 } }, meta: false }} />

Values out of these ranges fail with [EINVALDATA](/docs/api/basics/error-codes#einvaldata).

## With other options

- Chunks never include the table of contents, so turning on [toc](/docs/api/parameters/markdown/toc) with chunks fails with EINVALDATA.
- With [selectorAll](/docs/api/parameters/markdown/selectorAll), you get one list of chunks per element.
- When the selector matches nothing, you get an empty list.
- With [embed](/docs/api/parameters/embed), the response body is the list as JSON.
