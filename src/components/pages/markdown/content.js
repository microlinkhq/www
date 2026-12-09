export const CHUNK_FACTS = [
  'Each chunk holds up to 512 tokens by default, any size from 256 to 8192. The next chunk under the same heading repeats up to 64 of them.',
  'The token count is exact, from o200k_base, the tokenizer behind OpenAI models such as GPT-4o.',
  'A chunk never spans two headings. Paragraphs, lists, code blocks and tables stay whole unless one alone is over the size.'
]

export const OPTIONS = [
  {
    name: 'selector',
    example: 'main',
    description:
      'Convert only the first element that matches, such as main or article.'
  },
  {
    name: 'selectorAll',
    example: 'article',
    description: 'Convert every element that matches. The field becomes a list.'
  },
  {
    name: 'exclude',
    example: 'nav,footer',
    description:
      'Remove up to 50 selectors before converting, such as cookie banners.'
  },
  {
    name: 'toc',
    example: 'false',
    description: 'Skip the table of contents that opens a page with headings.'
  },
  {
    name: 'images',
    example: 'false',
    description: 'Remove every image.'
  },
  {
    name: 'links',
    example: 'false',
    description: 'Keep the text of each link and drop its URL.'
  },
  {
    name: 'chunk',
    example: 'true',
    description: 'Split the Markdown into token-counted chunks for embeddings.'
  }
]

export const SOURCES = [
  {
    icon: 'html',
    title: 'Web pages',
    description:
      'Single-page apps render in a real browser first, so the Markdown holds the content JavaScript builds.',
    href: '/use-cases/website-to-markdown/javascript-rendered-pages'
  },
  {
    icon: 'pdf',
    title: 'PDF files',
    description:
      'Any PDF with a text layer. Point the url parameter at the file and send the same request.',
    href: '/use-cases/website-to-markdown/documents'
  },
  {
    icon: 'docx',
    title: 'Word documents',
    description:
      'docx files keep their headings, lists, tables and links. odt, rtf and epub work too.',
    href: '/use-cases/website-to-markdown/documents'
  },
  {
    icon: 'xlsx',
    title: 'Excel spreadsheets',
    description: 'Each sheet becomes a heading with a Markdown table under it.',
    href: '/use-cases/website-to-markdown/documents'
  },
  {
    icon: 'pptx',
    title: 'PowerPoint decks',
    description:
      'Each slide title becomes a heading, with its text and bullets under it.',
    href: '/use-cases/website-to-markdown/documents'
  },
  {
    icon: 'youtube',
    title: 'YouTube transcripts',
    description:
      'A watch, share, shorts or embed URL returns the caption transcript as Markdown. Needs an API key, and the free one works.',
    href: '/use-cases/website-to-markdown/youtube-transcripts'
  }
]
