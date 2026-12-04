const vertical = 'social-media'
const category = 'Social media'

const ENTRIES = [
  {
    slug: 'social-media/instagram-post-scraper',
    vertical,
    category,
    name: 'Instagram post and Reel scraper',
    cta: 'Scrape Instagram posts',
    blurb:
      'Get the author, date, caption, like and comment counts and image of a public Instagram post or Reel from its URL.',
    keywords: [
      'instagram scraper',
      'instagram post scraper',
      'instagram scraper api',
      'instagram post api',
      'instagram reel api',
      'scrape instagram'
    ],
    related: [
      'social-media/instagram-profile-scraper',
      'social-media/instagram-post-screenshots',
      'social-media/scrape-tweets',
      'social-media/tiktok-scraper',
      'social-media/youtube-video-metadata',
      'scraping/website-to-json'
    ]
  },
  {
    slug: 'social-media/instagram-profile-scraper',
    vertical,
    category,
    name: 'Instagram profile data',
    cta: 'Scrape Instagram profiles',
    blurb:
      'Read the follower, following and post counts, the name and the avatar of a public Instagram profile from its URL.',
    keywords: [
      'instagram profile scraper',
      'instagram followers api',
      'instagram follower count api',
      'instagram profile api'
    ],
    related: [
      'social-media/instagram-post-scraper',
      'social-media/instagram-post-screenshots',
      'social-media/scrape-tweets',
      'social-media/tiktok-scraper',
      'social-media/social-media-mcp',
      'website-metadata/custom-fields'
    ]
  },
  {
    slug: 'social-media/instagram-post-screenshots',
    vertical,
    category,
    name: 'Instagram post screenshots',
    cta: 'Screenshot Instagram posts',
    blurb:
      'Capture a public Instagram post as an image, with the photo, the likes and the caption, and no login wall.',
    keywords: [
      'instagram post screenshot',
      'screenshot instagram post',
      'instagram post to image'
    ],
    related: [
      'social-media/instagram-post-scraper',
      'social-media/instagram-profile-scraper',
      'social-media/tweet-screenshots',
      'social-media/social-media-mcp',
      'website-screenshot/capture-element',
      'website-screenshot/built-in-proxy'
    ]
  },
  {
    slug: 'social-media/scrape-tweets',
    vertical,
    category,
    name: 'Scrape tweets from a URL',
    cta: 'Scrape tweets',
    blurb:
      'Get the text, author, date, image and MP4 video of a public X post from its URL, one post per request.',
    keywords: [
      'scrape tweets',
      'twitter scraping api',
      'twitter scraper api',
      'twitter media scraper',
      'twitter api alternative',
      'x scraper'
    ],
    related: [
      'social-media/tweet-screenshots',
      'social-media/instagram-post-scraper',
      'social-media/tiktok-scraper',
      'social-media/youtube-video-metadata',
      'social-media/social-media-mcp',
      'scraping/website-to-json'
    ]
  },
  {
    slug: 'social-media/tweet-screenshots',
    vertical,
    category,
    name: 'Tweet screenshots from code',
    cta: 'Screenshot tweets',
    blurb:
      'Capture a tweet as a clean image of the real post, in light or dark mode, with one request.',
    keywords: [
      'tweet screenshot api',
      'screenshot tweets automatically',
      'tweet to image api',
      'twitter post screenshot'
    ],
    related: [
      'social-media/scrape-tweets',
      'social-media/instagram-post-screenshots',
      'social-media/social-media-mcp',
      'website-screenshot/capture-element',
      'website-screenshot/dark-mode',
      'website-screenshot/open-graph-images'
    ]
  },
  {
    slug: 'social-media/tiktok-scraper',
    vertical,
    category,
    name: 'TikTok video data',
    cta: 'Scrape TikTok videos',
    blurb:
      'Get the author, date, caption, cover image and embed player of a public TikTok video from its URL.',
    keywords: [
      'tiktok scraper',
      'tiktok scraper api',
      'scrape tiktok',
      'tiktok metadata',
      'tiktok caption extractor',
      'tiktok research api'
    ],
    related: [
      'social-media/instagram-post-scraper',
      'social-media/scrape-tweets',
      'social-media/youtube-video-metadata',
      'social-media/social-media-mcp',
      'scraping/website-to-json',
      'website-metadata/blocked-sites'
    ]
  },
  {
    slug: 'social-media/youtube-video-metadata',
    vertical,
    category,
    name: 'YouTube video metadata',
    cta: 'Get YouTube video metadata',
    blurb:
      'Get the title, description, channel, date and thumbnail of a YouTube video or Short from its URL.',
    keywords: [
      'youtube video metadata',
      'scrape youtube',
      'youtube scraper',
      'youtube video info',
      'youtube metadata extractor',
      'get youtube thumbnail from url'
    ],
    related: [
      'website-to-markdown/youtube-transcripts',
      'social-media/tiktok-scraper',
      'social-media/scrape-tweets',
      'social-media/instagram-post-scraper',
      'social-media/social-media-mcp',
      'website-metadata/brand-colors'
    ]
  },
  {
    slug: 'social-media/social-media-mcp',
    vertical,
    category,
    name: 'Social media MCP server',
    cta: 'Connect the MCP server',
    blurb:
      'Let an AI agent read YouTube, Instagram, TikTok and X posts through one MCP server.',
    keywords: [
      'youtube mcp',
      'instagram mcp',
      'tiktok mcp',
      'youtube mcp server',
      'x mcp server',
      'instagram mcp server',
      'youtube transcript mcp',
      'twitter mcp server'
    ],
    related: [
      'social-media/youtube-video-metadata',
      'social-media/instagram-post-scraper',
      'social-media/scrape-tweets',
      'social-media/tiktok-scraper',
      'website-to-markdown/youtube-transcripts',
      'website-to-markdown/llm-context'
    ]
  },
  {
    slug: 'social-media/linkedin-scraper',
    vertical,
    category,
    draft: true,
    name: 'LinkedIn scraper for public pages',
    cta: 'Scrape LinkedIn pages',
    blurb:
      'Read a public LinkedIn company page, profile or post from its URL as Markdown and JSON, with no LinkedIn account and no cookies.',
    keywords: [
      'linkedin scraper',
      'linkedin scraping',
      'linkedin data scraper',
      'scrape linkedin',
      'linkedin scraper api',
      'linkedin scraping api',
      'linkedin data api',
      'linkedin company scraper'
    ],
    related: [
      'social-media/linkedin-profile-scraper',
      'social-media/linkedin-jobs-scraper',
      'social-media/linkedin-post-scraper',
      'social-media/linkedin-mcp',
      'social-media/scrape-tweets',
      'scraping/website-to-json'
    ]
  },
  {
    slug: 'social-media/linkedin-profile-scraper',
    vertical,
    category,
    draft: true,
    name: 'LinkedIn profile data',
    cta: 'Scrape LinkedIn profiles',
    blurb:
      'Get the name, headline, location, experience, education and recent activity of a public LinkedIn profile from its URL.',
    keywords: [
      'linkedin profile scraper',
      'scrape linkedin profiles',
      'linkedin profile api',
      'linkedin profile data api',
      'linkedin profile to json'
    ],
    related: [
      'social-media/linkedin-scraper',
      'social-media/linkedin-post-scraper',
      'social-media/linkedin-jobs-scraper',
      'social-media/linkedin-mcp',
      'social-media/instagram-profile-scraper',
      'website-metadata/blocked-sites'
    ]
  },
  {
    slug: 'social-media/linkedin-jobs-scraper',
    vertical,
    category,
    draft: true,
    name: 'LinkedIn job postings',
    cta: 'Scrape LinkedIn jobs',
    blurb:
      'Turn a LinkedIn job search or job posting URL into Markdown: the list of openings with their links, or one posting with its full description.',
    keywords: [
      'linkedin jobs scraper',
      'linkedin job scraper',
      'linkedin jobs api',
      'scrape linkedin jobs',
      'linkedin job postings api'
    ],
    related: [
      'social-media/linkedin-scraper',
      'social-media/linkedin-profile-scraper',
      'social-media/linkedin-post-scraper',
      'social-media/linkedin-mcp',
      'social-media/scrape-tweets',
      'scraping/website-to-json'
    ]
  },
  {
    slug: 'social-media/linkedin-post-scraper',
    vertical,
    category,
    draft: true,
    name: 'LinkedIn posts and articles',
    cta: 'Scrape LinkedIn posts',
    blurb:
      'Get the author, text, date and first comments of a public LinkedIn post, or the full text of an article, from its URL.',
    keywords: [
      'linkedin post scraper',
      'linkedin posts api',
      'linkedin post api',
      'scrape linkedin posts'
    ],
    related: [
      'social-media/linkedin-scraper',
      'social-media/linkedin-profile-scraper',
      'social-media/linkedin-jobs-scraper',
      'social-media/linkedin-mcp',
      'social-media/scrape-tweets',
      'website-to-markdown/llm-context'
    ]
  },
  {
    slug: 'social-media/linkedin-mcp',
    vertical,
    category,
    draft: true,
    name: 'LinkedIn MCP server',
    cta: 'Connect LinkedIn to your agent',
    blurb:
      'Let an AI agent read public LinkedIn profiles, company pages, job postings and posts through an MCP server, with no LinkedIn account.',
    keywords: ['linkedin mcp', 'linkedin mcp server'],
    related: [
      'social-media/linkedin-scraper',
      'social-media/linkedin-profile-scraper',
      'social-media/linkedin-jobs-scraper',
      'social-media/linkedin-post-scraper',
      'social-media/social-media-mcp',
      'website-to-markdown/llm-context'
    ]
  }
]

export const SOCIAL_MEDIA = ENTRIES.filter(({ draft }) => !draft)

export const SOCIAL_MEDIA_DRAFTS = ENTRIES.filter(({ draft }) => draft)
