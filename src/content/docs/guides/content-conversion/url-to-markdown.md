---
title: 'URL to Markdown'
description: 'Use Microlink API to convert any URL (a web page, a PDF, or a docx, xlsx, or pptx document) into Markdown for search, LLM, and document workflows.'
---

import { Figcaption } from 'components/markdown/Figcaption'
import { MultiCodeEditorInteractive } from 'components/markdown/MultiCodeEditorInteractive'
import { Link } from 'components/elements/Link'

Set [markdown](/docs/api/parameters/markdown) to `true` to serialize any URL as Markdown. This is the direct recipe for LLM ingestion, RAG pipelines, docs imports, and any workflow that should not carry raw HTML.

<MultiCodeEditorInteractive
  height={280}
  mqlCode={{
    url: 'https://docs.stripe.com/api',
    markdown: true,
    meta: false
  }}
/>

<Figcaption>Read the converted page from <code>data.markdown</code>.</Figcaption>

## Any source URL works the same way

Point [url](/docs/api/parameters/url) at a web page, a PDF file, or an office document. Microlink converts a PDF or `docx`/`xlsx`/`pptx` file to an HTML DOM at fetch time, so the same `markdown: true` request turns it into readable Markdown:

<MultiCodeEditorInteractive
  height={280}
  mqlCode={{
    url: 'https://cdn.microlink.io/file-examples/sample.docx',
    markdown: true,
    meta: false
  }}
/>

<Figcaption>Swap the URL for a <code>.pdf</code>, <code>.xlsx</code>, or <code>.pptx</code> file and the request is identical.</Figcaption>

## Return Markdown directly

Add [embed](/docs/api/parameters/embed) with `markdown` when the API URL should return Markdown instead of JSON:

<MultiCodeEditorInteractive
  height={300}
  mqlCode={{
    url: 'https://docs.stripe.com/api',
    markdown: true,
    meta: false,
    embed: 'markdown'
  }}
/>

<Figcaption>The response body is Markdown and the content type is <code>text/markdown</code>.</Figcaption>

The same request as a raw URL:

```bash
https://api.microlink.io?url=https://docs.stripe.com/api&markdown=true&meta=false&embed=markdown
```

## Scope noisy pages

If the full page includes navigation, footers, or cookie banners, scope the conversion to the main content wrapper:

<MultiCodeEditorInteractive
  height={300}
  mqlCode={{
    url: 'https://microlink.io/docs/api/getting-started/overview',
    markdown: {
      selector: 'main'
    },
    meta: false,
    embed: 'markdown'
  }}
/>

<Figcaption>Use <code>main</code>, <code>article</code>, or a page-specific [selector](/docs/sdk/methods/extract/selector) when the full page is too noisy.</Figcaption>

`selectorAll` converts every element that matches, and the field is then a list.

## Trim the Markdown

Next to `selector` and `selectorAll`, these four options trim the Markdown, and `chunk` splits it (see [Chunk for embeddings](#chunk-for-embeddings)). Any other option answers `EINVALQUERY`.

- `exclude`: a CSS selector, or a list of up to 50, for elements to remove before conversion, such as cookie banners or feedback widgets that [selector](/docs/sdk/methods/extract/selector) alone cannot leave out. When the rule has a `selector`, `exclude` only sees the selected element, so write it relative to that element.
- `toc`: `false` skips the table of contents that opens a page with headings. It repeats every heading, so turn it off when the Markdown goes to an LLM or an embedding index.
- `images`: `false` removes images.
- `links`: `false` keeps the text of each link and drops its URL. The table of contents lists its headings as plain text too.

<MultiCodeEditorInteractive
  height={340}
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

<Figcaption>Every option is part of the cache key, so each combination is cached on its own.</Figcaption>

The same request as a raw URL:

```bash
https://api.microlink.io?url=https://docs.stripe.com/api&markdown.selector=main&markdown.exclude=nav,footer&markdown.toc=false&markdown.images=false&markdown.links=false&meta=false&embed=markdown
```

## Name the field with a data rule

`markdown` is a shorthand for a [data](/docs/api/parameters/data) rule called `markdown` with [attr](/docs/sdk/methods/extract/attr) set to `markdown`. Both forms send the same request and share the same cache entry. Write the rule yourself when you want another field name, or several Markdown fields in one response:

<MultiCodeEditorInteractive
  height={340}
  mqlCode={{
    url: 'https://docs.stripe.com/api',
    data: {
      intro: {
        selector: 'main p',
        attr: 'markdown'
      },
      body: {
        selector: 'main',
        attr: 'markdown',
        toc: false
      }
    },
    meta: false
  }}
/>

<Figcaption><code>exclude</code>, <code>toc</code>, <code>images</code>, <code>links</code>, and <code>chunk</code> only apply when <code>attr</code> is <code>markdown</code>. A <Link href='/docs/sdk/methods/extract/attr#nested-rules' children='nested rule' /> takes them too. On any other rule, on an <code>evaluate</code> rule, or inside a top-level <code>evaluate</code> rule, they answer <code>EINVALDATA</code>.</Figcaption>

Sending `markdown` next to a `data.markdown` rule answers `EINVALQUERY`, so pick one form per request.

## Chunk for embeddings

`chunk` splits the Markdown into a list of `{ text, tokens, headings }` ready to embed, so a RAG pipeline can index the response as it comes:

<MultiCodeEditorInteractive
  height={240}
  mqlCode={{
    url: 'https://docs.stripe.com/api',
    markdown: { selector: 'main', chunk: { tokens: 512, overlap: 64 } },
    meta: false
  }}
/>

<Figcaption><code>tokens</code> is the exact count of the <code>o200k_base</code> tokenizer, and <code>headings</code> is the path of headings the chunk sits under.</Figcaption>

A chunk never spans two headings, and paragraphs, lists, code blocks, and tables are only split when one alone is over the budget. See [chunk](/docs/api/parameters/markdown/chunk) for the options and their ranges.

## Keep metadata when useful

For LLM and indexing workflows, setting [meta](/docs/api/parameters/meta) to `true` prepends YAML frontmatter with normalized fields such as title, description, author, publisher, date, word count, and reading time. Keep `meta: false` when you only want the Markdown body.

## YouTube videos

With an API key (the free one works), point [url](/docs/api/parameters/url) at a YouTube video URL (`watch`, `youtu.be`, `shorts`, or `embed`) and Microlink returns the video's caption transcript as the Markdown body, with `title`, `author`, `image`, and `date` resolved from the video metadata. Without a key, the free endpoint answers [EPROXYNEEDED](/docs/api/basics/error-codes#eproxyneeded).

<MultiCodeEditorInteractive
  height={300}
  mqlCode={{
    url: 'https://www.youtube.com/watch?v=tY2M2g-tG1Q',
    data: {
      transcript: {
        attr: 'markdown'
      }
    },
    meta: false,
    apiKey: 'YOUR_API_TOKEN'
  }}
/>

<Figcaption>Read the caption transcript from <code>data.transcript</code>.</Figcaption>

The transcript is the video's own caption language: manual subtitles when the creator provided them, otherwise the auto-generated ones. Videos without captions, and live or private videos, return the standard metadata without a transcript body.

## Supported source formats

Any HTML page works. Direct file URLs are converted first: PDFs with a text layer, and the office formats `docx`, `xlsx`, `pptx`, `odt`, `rtf`, and `epub`. Image-only PDF scans, the legacy binary formats (`doc`, `xls`, `ppt`), and the OpenDocument spreadsheet and presentation formats (`ods`, `odp`) are not converted: the request still succeeds, but the field is left as the raw response instead of readable Markdown.

## Next step

Use <Link href='/docs/guides/data-extraction/page-preparation' children='Data extraction: Page preparation' /> when the output is noisy or incomplete. Use <Link href='/docs/guides/content-conversion/url-to-text' children='URL to Text' /> when the consumer only needs readable text, or <Link href='/docs/guides/content-conversion/url-to-html' children='URL to HTML' /> when you need markup.

## See also

Every recipe is in the <Link href='/use-cases/website-to-markdown' children='website to Markdown use cases' />. The most common ones:

- <Link href='/use-cases/website-to-markdown/with-metadata' children='Markdown with metadata frontmatter' />: title, author, date and reading time on top of the body.
- <Link href='/use-cases/website-to-markdown/clean-content' children='Clean Markdown, no boilerplate' />: scope the conversion to the content.
- <Link href='/use-cases/website-to-markdown/documents' children='PDF and office documents to Markdown' />: the same request for files.
- <Link href='/use-cases/website-to-markdown/youtube-transcripts' children='YouTube transcripts as Markdown' />: captions as a document.
