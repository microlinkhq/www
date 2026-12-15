const ACCENTS = {
  screenshot: '#7B61FF',
  pdf: '#EA407B',
  embed: '#6366F1',
  metadata: '#F97316',
  logo: '#F59E0B',
  markdown: '#00B4D8',
  html: '#0EA5E9',
  text: '#14B8A6',
  video: '#F43F5E',
  audio: '#D946EF',
  links: '#3B82F6',
  images: '#10B981',
  videos: '#FB7185',
  audios: '#C084FC',
  emails: '#06B6D4',
  technologies: '#A855F7',
  lighthouse: '#EAB308',
  search: '#22C55E',
  function: '#64748B',
  extract: '#067df7'
}

export const EXAMPLES = [
  {
    tool: 'screenshot',
    prompt:
      'Screenshot the Stripe pricing page with a dark browser overlay and share it with the team',
    result:
      'A framed, browser-chrome PNG hosted on CDN, ready to paste into Notion or Slack.',
    span: 2
  },
  {
    tool: 'screenshot',
    prompt:
      'Take a full-page screenshot of our landing page and export it as a JPEG',
    result:
      'A pixel-perfect full-page capture (every section, above and below the fold) as a JPEG URL.',
    hidden: true
  },
  {
    tool: 'screenshot',
    prompt:
      'Screenshot only the hero section of linear.app using its CSS selector',
    result:
      'An element-level crop of exactly the DOM node you named. Nothing more, nothing less.',
    hidden: true
  },
  {
    tool: 'screenshot',
    prompt:
      'Capture a mobile view of twitter.com at iPhone size for the design review',
    result:
      'A screenshot taken at 390 x 844 mobile viewport, identical to what a real iPhone sees.',
    hidden: true
  },
  {
    tool: 'pdf',
    prompt:
      'Convert this documentation page to an A4 PDF and send it to the client',
    result:
      'A print-ready PDF with full CSS rendering, hosted on CDN and available immediately.'
  },
  {
    tool: 'pdf',
    prompt:
      'Generate a landscape PDF of this analytics dashboard for the board meeting',
    result:
      'A landscape-format PDF at the exact dimensions you specified: charts, colors, and all.',
    hidden: true
  },
  {
    tool: 'pdf',
    prompt: 'Export this invoice page as a PDF so I can send it to accounting',
    result:
      'A pixel-accurate A4 PDF: fonts, tables, and layout fully rendered, ready to download.',
    hidden: true
  },
  {
    tool: 'embed',
    prompt: 'Give me the embeddable iframe for this YouTube video',
    result:
      'oEmbed-ready { html, scripts }. Drop it straight into your page, no manual markup.'
  },
  {
    tool: 'embed',
    prompt:
      'Get the embed code for this Tweet so I can put it in our blog post',
    result:
      'The oEmbed HTML plus the script URLs it needs, rendered exactly like the source.',
    hidden: true
  },
  {
    tool: 'markdown',
    prompt:
      'Read this research paper and summarise the key findings in bullet points',
    result:
      'Clean Markdown (80 % fewer tokens than raw HTML) fed straight into the LLM context.'
  },
  {
    tool: 'markdown',
    prompt:
      'Convert this Wikipedia article to Markdown so I can paste it into Notion',
    result:
      'Structured Markdown (headings, lists, links all preserved), ready to paste anywhere.',
    hidden: true
  },
  {
    tool: 'markdown',
    prompt:
      'Turn the React docs page into Markdown and find every code example',
    result:
      'Full-page Markdown with all code blocks intact. Grep, filter, or pipe into your workflow.',
    hidden: true
  },
  {
    tool: 'html',
    prompt:
      'Get the raw HTML of this product page, scoped to the main article node',
    result:
      'The page HTML scoped to your selector, server-rendered by a real browser, ready to parse.'
  },
  {
    tool: 'html',
    prompt: 'Fetch the full HTML of this page after its JavaScript has run',
    result:
      'Fully-rendered HTML from a real browser, dynamic content included, not just the shell.',
    hidden: true
  },
  {
    tool: 'text',
    prompt:
      'Extract the plain text content of this article so I can count the words',
    result:
      'Raw readable text (no tags, no scripts, no noise), ready for analysis or summarisation.'
  },
  {
    tool: 'text',
    prompt:
      'Extract the article body from this page without the nav or footer noise',
    result:
      'Main content only: navigation, headers, footers, and ads stripped out automatically.',
    hidden: true
  },
  {
    tool: 'metadata',
    prompt:
      'Fetch the title, OG image, and description for each of these 10 blog posts',
    result:
      'Normalized metadata for every URL: title, description, image, author, date, and logo.'
  },
  {
    tool: 'metadata',
    prompt:
      'Check if this article has an author and publication date in its metadata',
    result:
      'Parsed author name and ISO date from the page meta. Null if absent, never guessed.',
    hidden: true
  },
  {
    tool: 'metadata',
    prompt:
      'Get the OG image and title for this URL so I can build a link preview',
    result:
      'Open Graph image, title, and description, normalized for your link-preview component.',
    hidden: true
  },
  {
    tool: 'logo',
    prompt: 'Get the brand logo for stripe.com in a square shape',
    result:
      'The logo asset (url, type, and dimensions) with a square icon variant when you ask for one.'
  },
  {
    tool: 'logo',
    prompt:
      'Pull the logo of every company in this list for our comparison table',
    result:
      'A direct, CDN-hosted logo URL per site, normalized and ready to render.',
    hidden: true
  },
  {
    tool: 'video',
    prompt:
      'Extract the playable video URL from this YouTube page so I can embed it',
    result:
      'A direct playable source URL. Works with YouTube, Vimeo, TikTok, and hundreds more.',
    span: 2
  },
  {
    tool: 'video',
    prompt:
      'Get the direct MP4 from this Vimeo embed so I can cache it locally',
    result:
      'A direct, playable MP4 source URL. No embed, no JavaScript, no rate limits.',
    hidden: true
  },
  {
    tool: 'video',
    prompt:
      'Pull the video source from this TikTok so I can use it in our montage',
    result:
      'A watermark-free direct video URL, ready to download or pipe into ffmpeg.',
    hidden: true
  },
  {
    tool: 'audio',
    prompt:
      'Extract the audio stream from this SoundCloud track so I can embed it',
    result:
      'A direct playable audio URL from SoundCloud. No scraping setup, no rate limits.'
  },
  {
    tool: 'audio',
    prompt:
      'Get the audio source from this Spotify episode so I can transcribe it',
    result:
      'A direct audio stream URL, ready to pipe into Whisper or any transcription tool.',
    hidden: true
  },
  {
    tool: 'links',
    prompt: 'Collect every link on this blog index page',
    result:
      'An array of absolute, deduped URLs. Scope it to a CSS selector when you need a subset.'
  },
  {
    tool: 'links',
    prompt: 'Get all the outbound links from this documentation page',
    result:
      'Every <a href> on the page, resolved to absolute URLs and deduplicated.',
    hidden: true
  },
  {
    tool: 'images',
    prompt: 'Grab every image URL from this product gallery',
    result:
      'An array of absolute, deduped image URLs, scoped to a selector if you want just the gallery.'
  },
  {
    tool: 'images',
    prompt: 'Pull all the images from this article so I can archive them',
    result:
      'Every <img src> on the page, resolved to absolute URLs and deduplicated.',
    hidden: true
  },
  {
    tool: 'videos',
    prompt: 'List every video source embedded on this page',
    result:
      'An array of absolute, deduped <video>/<source> URLs: the whole page, not just the primary one.'
  },
  {
    tool: 'audios',
    prompt: 'Collect every audio file linked on this podcast page',
    result:
      'An array of absolute, deduped <audio>/<source> URLs from across the page.'
  },
  {
    tool: 'emails',
    prompt: "Find every email address on this company's contact page",
    result:
      'A deduped array of addresses, pulled from mailto: links and plain text alike.'
  },
  {
    tool: 'emails',
    prompt: 'Scrape all the emails from this conference speakers page',
    result:
      'Every address on the page, from links and body text, deduplicated.',
    hidden: true
  },
  {
    tool: 'technologies',
    prompt: "Detect what stack our competitor's site is running",
    result:
      'A Wappalyzer report: frameworks, CDNs, analytics, e-commerce platforms, and more.'
  },
  {
    tool: 'technologies',
    prompt: 'Tell me what CMS and analytics tools this site uses',
    result:
      'Detected technologies grouped by category: CMS, CDN, analytics, A/B testing.',
    hidden: true
  },
  {
    tool: 'lighthouse',
    prompt:
      'Audit our checkout page for performance and flag the biggest bottlenecks',
    result:
      'Lighthouse scores for performance, accessibility, best-practices, and SEO, with the failing rules.'
  },
  {
    tool: 'lighthouse',
    prompt:
      'Check our new landing page for accessibility issues before we ship',
    result:
      'The Lighthouse accessibility score with every failing rule listed. Fix before launch, not after.',
    hidden: true
  },
  {
    tool: 'search',
    prompt:
      'Search Google for the top MCP servers and give me structured results',
    result:
      'Ranked results (title, url, description) plus knowledge graph and related searches. Needs an API key.',
    span: 2
  },
  {
    tool: 'search',
    prompt: 'Get the latest news about Anthropic as structured data',
    result:
      'News-vertical results with source and date. Google operators like site: work as-is. Needs an API key.',
    hidden: true
  },
  {
    tool: 'function',
    prompt: 'Run a script on this page to grab the price after the JS loads',
    result:
      "Your JavaScript executed in Microlink's server-side browser. The return value comes straight back."
  },
  {
    tool: 'function',
    prompt: 'Scroll this infinite feed and return every post title',
    result:
      'Custom browser automation in a sandbox: you write the function, we run it and return the value.',
    hidden: true
  },
  {
    tool: 'extract',
    prompt:
      'Scrape every pricing plan name and monthly price from this SaaS page',
    result:
      'Structured JSON with the exact fields you asked for, extracted via CSS selectors.',
    span: 2
  },
  {
    tool: 'extract',
    prompt:
      'Get the metadata and a full-page screenshot of vercel.com in one request',
    result:
      'Title, description, OG image, plus a screenshot URL, all composed in a single call.',
    hidden: true
  },
  {
    tool: 'extract',
    prompt: 'Pull the product name, SKU, and price for each item on this page',
    result:
      'A clean JSON array (one object per product) with every field you named.',
    hidden: true
  }
].map(example => ({ ...example, accent: ACCENTS[example.tool] }))

export const TOOLS = [
  'screenshot',
  'pdf',
  'embed',
  'metadata',
  'logo',
  'markdown',
  'html',
  'text',
  'video',
  'audio',
  'links',
  'images',
  'videos',
  'audios',
  'emails',
  'technologies',
  'lighthouse',
  'search',
  'function',
  'extract'
].map(tool => ({ tool, accent: ACCENTS[tool] }))
