export const LISTING_ONE_LINER =
  'read any page, capture screenshots and PDFs, and turn URLs into structured data.'

export const LISTING_INTRO =
  'Give it any public URL and your agent gets the page in the shape it needs: readable content, a visual capture, structured data or the media behind it.'

export const CAPABILITIES = [
  {
    name: 'Markdown, text and HTML',
    text: 'The page as clean markdown, plain text or rendered HTML.'
  },
  {
    name: 'Metadata',
    text: 'Title, description, author, publisher, date, language, image and logo, unified from Open Graph, Twitter Cards, JSON-LD and the HTML.'
  },
  { name: 'Logo', text: 'The brand logo behind any URL.' },
  {
    name: 'Screenshot',
    text: 'The page as a hosted image, viewport or full page.'
  },
  { name: 'PDF', text: 'The page as a hosted PDF.' },
  {
    name: 'Video and audio',
    text: 'The direct playable file behind a page or post.'
  },
  {
    name: 'Links, images, videos, audios and emails',
    text: 'Every one found on the page.'
  },
  { name: 'Extract', text: 'Specific fields pulled out with CSS selectors.' },
  {
    name: 'Embed',
    text: 'oEmbed iframe markup for YouTube, X, Spotify, TikTok and hundreds of other providers.'
  },
  { name: 'Technologies', text: 'The tech stack a site runs on.' },
  {
    name: 'Lighthouse',
    text: 'A performance, accessibility and SEO audit.'
  },
  { name: 'Search', text: 'Google results as structured data.' }
]

export const EXAMPLE_PROMPTS = [
  {
    prompt:
      'Summarize https://modelcontextprotocol.io/docs/getting-started/intro in three bullets.',
    tool: 'microlink_markdown'
  },
  {
    prompt: 'Take a screenshot of https://news.ycombinator.com.',
    tool: 'microlink_screenshot'
  },
  {
    prompt: 'What tech stack does https://vercel.com use?',
    tool: 'microlink_technologies'
  },
  {
    prompt:
      'What are the title, description and preview image of https://www.anthropic.com/news?',
    tool: 'microlink_metadata'
  }
]

export const DATA_ACCESS = [
  'Calls run on the Microlink account you sign in with, through OAuth.',
  'The connector only reads pages anyone can open on the public internet. It does not sign in, click or type on websites, read your files or conversation history, or change anything in your Microlink account.',
  'Screenshots and PDFs come back as links to files hosted by Microlink.'
]

export const BEFORE_CONNECTING =
  'A Microlink account. A free one works, and paid plans raise the quota.'
