import React from 'react'
import { SECTION_VERTICAL_SPACING, borders, colors, theme } from 'theme'
import { Link } from 'components/elements/Link'
import LineBreak from 'components/elements/LineBreak'
import Faq from 'components/patterns/Faq/Faq'
import { FREE_PLAN_REQUESTS_PER_DAY } from 'helpers/free-tier'

let questions

export const getFaqQuestions = () => {
  if (questions) return questions
  questions = [
    {
      question: 'What is a URL to Markdown API?',
      answer: (
        <>
          <div>
            An API that takes a URL and returns the page as clean Markdown:
            headings, lists, tables, links and code, without the scripts, styles
            and layout markup of the HTML.
          </div>
          <div>
            With Microlink it is one GET request:{' '}
            <i>
              https://api.microlink.io?url=https://example.com&amp;markdown=true
            </i>
            . Pages that build their content with JavaScript load in a real
            browser first. See the{' '}
            <Link href='/docs/api/parameters/markdown'>markdown parameter</Link>{' '}
            for every option.
          </div>
        </>
      )
    },
    {
      question: 'How do I convert a web page to Markdown for an LLM?',
      answer: (
        <>
          <div>
            Send the page URL with markdown=true and read data.markdown from the
            JSON response. Add embed=markdown to get the Markdown itself as the
            response body, ready to paste into a prompt.
          </div>
          <div>
            Narrow it with markdown.selector=main and turn off the table of
            contents with markdown.toc=false, since it repeats every heading.
            Try any URL in the free{' '}
            <Link href='/tools/url-to-markdown'>URL to Markdown tool</Link>.
          </div>
        </>
      )
    },
    {
      question: 'How should I choose a URL to Markdown API for RAG?',
      answer: (
        <>
          <div>
            Run it on the pages you plan to index. Look for complete content on
            pages built with JavaScript, a way to leave navigation and cookie
            banners out, PDFs and Office files through the same request, and
            chunks with real token counts.
          </div>
          <div>
            With Microlink, markdown.selector and markdown.exclude keep the page
            chrome out, and markdown.chunk returns chunks that follow your
            headings with the exact o200k_base token count. Read the{' '}
            <Link href='/docs/guides/content-conversion/url-to-markdown'>
              URL to Markdown guide
            </Link>{' '}
            for the full recipe.
          </div>
          <div>
            Our{' '}
            <Link href='/blog/best-url-to-markdown-apis-for-llms'>
              comparison of URL to Markdown APIs
            </Link>{' '}
            sets price, free plans and features side by side.
          </div>
        </>
      )
    },
    {
      question: 'Can the API split the Markdown into chunks for embeddings?',
      answer: (
        <>
          <div>
            Yes. markdown.chunk=true returns a list of chunks instead of one
            string. Each one has its text, its token count and the headings it
            sits under, such as ["Install", "macOS"].
          </div>
          <div>
            The default is 512 tokens per chunk with 64 of overlap. Set
            markdown.chunk.tokens from 256 to 8192, and markdown.chunk.overlap
            from 0 to 1024, at most half the chunk size. A chunk never spans two
            headings. See{' '}
            <Link href='/docs/api/parameters/markdown/chunk#chunk-size-and-overlap'>
              chunk size and overlap
            </Link>
            .
          </div>
        </>
      )
    },
    {
      question:
        'Can I convert PDF, Word, Excel or PowerPoint files to Markdown?',
      answer: (
        <>
          <div>
            Yes. Point the url parameter at a PDF with a text layer, or a docx,
            xlsx, pptx, odt, rtf or epub file, and send the same markdown=true
            request. Each Excel sheet becomes a heading with a Markdown table.
          </div>
          <div>
            Scanned PDFs without a text layer and the legacy doc, xls and ppt
            formats are not converted. See{' '}
            <Link href='/use-cases/website-to-markdown/documents'>
              PDF and office documents to Markdown
            </Link>
            .
          </div>
        </>
      )
    },
    {
      question: 'Can I get a YouTube transcript as Markdown?',
      answer: (
        <>
          <div>
            Yes, with an API key (the free one works). A watch, share, shorts or
            embed URL returns the video’s captions as the Markdown body, with
            its title, author and date.
          </div>
          <div>
            Videos without captions, and live or private videos, return the
            metadata alone. See{' '}
            <Link href='/use-cases/website-to-markdown/youtube-transcripts'>
              YouTube transcripts as Markdown
            </Link>
            .
          </div>
        </>
      )
    },
    {
      question: 'How many tokens do I save by converting to Markdown?',
      answer: (
        <>
          <div>
            Markdown drops markup, scripts and styles, so the same page costs
            about 80% fewer tokens than raw HTML and more content fits in each
            context window.
          </div>
          <div>
            The HTML and Markdown comparison on this page estimates the tokens
            of both. Try any page in the{' '}
            <Link href='/tools/url-to-markdown'>URL to Markdown tool</Link>.
          </div>
        </>
      )
    },
    {
      question: 'Can I control what content is extracted?',
      answer: (
        <>
          <div>
            Yes. markdown.selector converts one element, such as main or
            article, and markdown.selectorAll converts every match as a list.
            markdown.exclude removes up to 50 selectors before converting.
          </div>
          <div>
            markdown.toc=false skips the table of contents,
            markdown.images=false removes images, and markdown.links=false keeps
            link text without the URLs. See{' '}
            <Link href='/docs/api/parameters/markdown'>the options</Link>.
          </div>
        </>
      )
    },
    {
      question: 'Can I get metadata alongside the Markdown?',
      answer: (
        <>
          <div>
            Yes. Metadata is on by default. With embed=markdown the body opens
            with YAML frontmatter: title, description, author, publisher, date,
            word count and reading time. Set meta=false for the Markdown alone.
          </div>
          <div>
            See <Link href='/metadata'>the Metadata API</Link> for every field.
          </div>
        </>
      )
    },
    {
      question: 'Does it work on any website?',
      answer: (
        <>
          <div>
            It works on public URLs. The site does not need to serve Markdown
            itself or opt in at its CDN.
          </div>
          <div>
            For pages that block bots, see{' '}
            <Link href='/use-cases/website-to-markdown/blocked-sites'>
              Markdown from bot-protected pages
            </Link>
            .
          </div>
        </>
      )
    },
    {
      question:
        'How does Microlink compare to other URL to Markdown providers?',
      answer: (
        <>
          <div>
            Choose Microlink when you already have the URLs. Each request
            converts one URL, and the same API returns screenshots, PDFs, and
            metadata. To find pages for a query and get their Markdown, use{' '}
            <Link href='/search'>Microlink Search</Link>.
          </div>
          <div>
            Choose a crawler such as Firecrawl when you need to find and convert
            the pages on a whole site. With Microlink, your code supplies each
            URL.
          </div>
          <div>
            Microlink charges the same price for each request, whichever output
            you choose, with the proxy included. Credit-based providers can
            charge more credits for some outputs.
          </div>
          <div>
            See the detailed comparisons against{' '}
            <Link href='/alternative/firecrawl'>Firecrawl</Link>,{' '}
            <Link href='/alternative/context-dev'>Context.dev</Link> and{' '}
            <Link href='/alternative/jina-reader'>Jina Reader</Link> for feature
            tables, pricing math, and migration notes.
          </div>
        </>
      )
    },
    {
      question: 'How do I integrate it?',
      answer: (
        <>
          <div>
            Call the API over HTTP, or use the{' '}
            <Link href='/docs/sdk/getting-started/overview'>Microlink SDK</Link>
            , the CLI or the <Link href='/integrations'>MCP server</Link>. The{' '}
            <Link href='/markdown/nodejs'>language guides</Link> cover Node.js,
            Python, Ruby, PHP and Go.
          </div>
          <div>
            For a quick test, open markdown.microlink.io/{'{url}'} in a browser
            or with curl and the Markdown comes back as the body.
          </div>
        </>
      )
    },
    {
      question: 'Is the URL to Markdown API free?',
      answer: (
        <>
          <div>
            Yes. Sign up for a free API key: {FREE_PLAN_REQUESTS_PER_DAY}
            &nbsp;requests per day with proxy, headers and ttl, no credit card.
            Every request costs the same, with or without chunks.
          </div>
          <div>
            For more volume, see the <Link href='/pricing'>Pro plans</Link>.
          </div>
        </>
      )
    }
  ]
  return questions
}

export const ProductInformation = () => {
  return (
    <Faq
      title='URL to Markdown API FAQ'
      caption={
        <>
          Everything you need to know about <LineBreak /> the Microlink URL to
          Markdown API.
        </>
      }
      css={theme({
        py: SECTION_VERTICAL_SPACING,
        bg: 'pinky',
        borderTop: `${borders[1]} ${colors.pinkest}`,
        borderBottom: `${borders[1]} ${colors.pinkest}`
      })}
      questions={getFaqQuestions()}
    />
  )
}
