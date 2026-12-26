const YOUTUBE_URL = 'https://www.youtube.com/watch?v=jNQXAC9IVRw'
const INSTAGRAM_URL = 'https://www.instagram.com/p/DKxwlfeyIbc/'
const X_URL = 'https://x.com/NASA/status/2113776971603689874'
const TIKTOK_URL = 'https://www.tiktok.com/@scout2015/video/6718335390845095173'

export const CONTENT = {
  slug: 'social-media/social-media-mcp',
  head: {
    title: 'YouTube MCP, Instagram MCP and TikTok MCP in one server',
    description:
      'Connect one MCP server and let your AI agent read YouTube transcripts, Instagram posts, X posts and TikTok videos from their URLs. One API key.'
  },
  hero: {
    title: 'Read YouTube, Instagram, TikTok and X from one MCP server',
    intro:
      'Connect a YouTube MCP server that reads Instagram, TikTok and X too: add @microlink/mcp to your AI client with an API key, paste a link, and the agent gets the transcript, the post text or the video data back. The scope is one public URL per tool call. It does not search a network, read a timeline or list the posts of a profile, so it fits agents that summarize, quote or catalog the links people hand them.',
    cta: { label: 'Set up the MCP server', href: '/integrations' }
  },
  problem: {
    eyebrow: 'The problem',
    title: 'Every network wants its own API before your agent reads a post',
    paragraphs: [
      'Your assistant gets a YouTube link and you want a summary of the talk, or an Instagram post, a tweet or a TikTok and you want what it says. The model cannot open the link: these networks render for logged-in apps and push automated traffic to a sign-in screen.',
      'Wiring each official API into the agent is a project per network. YouTube needs a Cloud project and a quota, X a developer app with prepaid credits, Instagram a Meta app with tokens, and the TikTok Research API is open only to approved researchers. MCP itself does not help with that part: it is the standard way for an agent to call tools, and the data comes from whichever server you connect.',
      'The Microlink MCP server exposes the [Microlink API](/integrations) as tools. The agent passes the URL, the server calls the API with your key, and the [built-in proxy](/features/proxy) resolves on its own when a network pushes back. One server, one key, four networks.'
    ]
  },
  how: {
    title: 'How to read social media posts over MCP',
    intro:
      'The server runs over stdio: your AI client starts it with npx and talks to it through standard input and output. It needs Node.js 24 or newer. The [MCP documentation](/docs/api/getting-started/mcp) has the config block to paste.',
    steps: [
      {
        label: '1 · Add the server with your API key',
        language: 'json',
        code: `{
  "mcpServers": {
    "microlink": {
      "command": "npx",
      "args": ["-y", "@microlink/mcp"],
      "env": {
        "MICROLINK_API_KEY": "your-api-key"
      }
    }
  }
}`,
        note: 'This is the block for Claude Desktop and Cursor. The server reads the key from MICROLINK_API_KEY, and every tool also accepts an apiKey argument that takes precedence for that call.'
      },
      {
        label: '2 · One tool call per network',
        language: 'json',
        code: `[
  { "name": "microlink_markdown", "arguments": { "url": "${YOUTUBE_URL}" } },
  { "name": "microlink_metadata", "arguments": { "url": "${INSTAGRAM_URL}" } },
  { "name": "microlink_markdown", "arguments": { "url": "${X_URL}" } },
  { "name": "microlink_metadata", "arguments": { "url": "${TIKTOK_URL}" } }
]`,
        note: 'You ask in plain language and the agent picks these calls. microlink_markdown returns the transcript of a YouTube video with captions and the text of an X post. microlink_metadata returns the author, date, caption and image of an Instagram post or a TikTok video. microlink_extract adds the MP4 of an X post with video: true, and the player of a TikTok with embed: true.'
      },
      {
        label: '3 · The same calls with the SDK',
        sdk: `const [transcript, post, tweet, tiktok] = await Promise.all([
  microlink.markdown('${YOUTUBE_URL}'),
  microlink.metadata('${INSTAGRAM_URL}'),
  microlink.markdown('${X_URL}'),
  microlink.metadata('${TIKTOK_URL}')
])`,
        note: 'Each tool wraps the SDK method of the same name, with the same inputs and the same result. When the flow moves from a chat into your own code, [markdown](/docs/sdk/methods/markdown) and [metadata](/docs/sdk/methods/metadata) return exactly what the agent saw.'
      },
      {
        label: '4 · What the agent gets back',
        language: 'json',
        code: `{
  "microlink_markdown (YouTube)": {
    "data": "All right, so here we are, in front of the elephants the cool thing about these guys is that they have …"
  },
  "microlink_markdown (X)": {
    "data": "We are not slowing down. 🚀\\n\\nOur Artemis III mission will send four astronauts to low Earth orbit next year …"
  },
  "microlink_metadata (TikTok)": {
    "data": {
      "author": "Scout, Suki & Stella",
      "date": "2019-07-27T13:32:33.000Z",
      "description": "Scramble up ur name & I’ll try to guess it😍❤️ #foryoupage #petsoftiktok #aesthetic"
    }
  }
}`,
        note: 'Real tool results for the example URLs, labeled by call and trimmed. Every tool returns its result under data. The Instagram call returns the same fields as the [Instagram post scraper](/use-cases/social-media/instagram-post-scraper).'
      }
    ],
    params: [
      {
        name: 'proxy',
        href: '/docs/api/parameters/proxy',
        note: 'Automatic with any API key, no value needed. It is what gets the calls past the networks that block automated traffic.'
      },
      {
        name: 'filter',
        href: '/docs/api/parameters/filter',
        note: 'Ask the agent to keep only the fields it needs, for example author and date, to keep tool results short in its context.'
      },
      {
        name: 'data',
        href: '/docs/api/parameters/data',
        note: 'Custom rules on microlink_metadata and microlink_extract, such as the like and comment counts of an Instagram post.'
      },
      {
        name: 'ttl',
        href: '/docs/api/parameters/ttl',
        note: 'Results are cached for 24 hours by default, so an agent that rereads the same link gets the cached answer.'
      }
    ],
    outro:
      'A deleted post does not raise an error. The tool call succeeds and the post fields come back empty or with a generic title, so tell the agent to check author on a microlink_metadata result before it quotes anything. A microlink_markdown result is plain text with no author field: tell the agent to check that it holds the transcript or the post text it asked for. The per-network pages show what an empty result looks like on [TikTok](/use-cases/social-media/tiktok-scraper), [YouTube](/use-cases/social-media/youtube-video-metadata) and [X](/use-cases/social-media/scrape-tweets). LinkedIn has its own page: the [LinkedIn MCP server](/use-cases/social-media/linkedin-mcp) guide covers profiles, company pages, job postings and posts.'
  },
  why: {
    title: 'Why one MCP server for TikTok, X, Instagram and YouTube',
    intro:
      'An agent that reads links needs one dependable way in, not a stack of per-network integrations. The [AI agents guide](/use-cases/industries/ai-agents) covers the rest of the pipeline.',
    cards: [
      {
        kicker: 'One key',
        title: 'One API key instead of four developer accounts.',
        body: 'Each official API has its own signup, credentials and rules, and TikTok’s is not open to commercial use. Here the only credential is your Microlink API key, set once in the server config, and the free one is enough to try every network.',
        note: 'The same key works outside the agent, so the [SDK and the API](/metadata) return what the tools returned.'
      },
      {
        kicker: 'Starts from the link',
        title: 'The URL in the chat is the whole input.',
        body: 'Official APIs look content up by numeric IDs, usernames or queries. People paste links. Every tool here takes the URL as it is, watch, youtu.be and Shorts links included, and the metadata tool returns the canonical URL with its result.',
        note: 'To feed whole pages to a model, not only social posts, see [Markdown as LLM context](/use-cases/website-to-markdown/llm-context).'
      },
      {
        kicker: 'More than social',
        title: 'The same server reads the rest of the web.',
        body: 'The tools are not built for one network. The agent that reads a tweet can also take a screenshot, generate a PDF or turn any article into Markdown, with the same key and the same cache, and cache hits do not count against your quota.',
        note: 'When not to: search inside a network, timelines, the posts of a profile, follower lists or engagement tracked over time. Each call reads one public URL as it is now. For those jobs, connect a tool built on the network’s official API.'
      }
    ]
  },
  faq: [
    {
      question:
        'How do I add a YouTube MCP server to Claude, Cursor or VS Code?',
      answer:
        'Add @microlink/mcp to the MCP config of your client with npx as the command and your API key in MICROLINK_API_KEY, then restart the client. The same server reads YouTube, Instagram, TikTok and X. The [MCP documentation](/docs/api/getting-started/mcp) has the exact block.'
    },
    {
      question: 'Can an MCP server get YouTube transcripts?',
      answer:
        'Yes, for videos with captions. Ask for the transcript and the agent calls microlink_markdown with the video URL. On a video with captions in many languages, check the language of the result: the track that comes back is not always the original one. A video without captions returns page text instead of a transcript. [YouTube transcripts as Markdown](/use-cases/website-to-markdown/youtube-transcripts) covers the same call from code.'
    },
    {
      question: 'Does the Instagram MCP server need an Instagram login?',
      answer:
        'No. The server reads what Instagram shows to a visitor who is not logged in, so there is no Instagram account, no Meta app and no access token. Public posts and Reels work. Posts from private accounts return empty fields, and the posts of a profile grid are not listed.'
    },
    {
      question: 'Do I need an API key for the social media MCP server?',
      answer:
        'Use one for Instagram, X, TikTok and LinkedIn. Without a key the server calls the keyless endpoint, which has no proxy, so a request that one of those networks blocks fails. Set MICROLINK_API_KEY in the server config or pass apiKey in a call. The free key includes the proxy.'
    },
    {
      question: 'Is it legal for an AI agent to read social media posts?',
      answer:
        'The server reads only what each network shows to a visitor who is not logged in, and it never signs in to an account. You are still responsible for what the agent does with the result: follow each network’s terms, respect the rights of the authors over their text and media, and handle personal data under the law that applies to you.'
    }
  ],
  cta: {
    headlinePrefix: 'Ready to give your agent',
    headlineAccent: 'social media access',
    body: 'YouTube transcripts, Instagram posts, X posts and TikTok videos from one MCP server and one API key. Get your free key and connect it today.',
    href: '/integrations',
    label: 'Connect the server'
  },
  howTo: {
    name: 'How to read social media posts from an AI agent over MCP',
    steps: [
      {
        title: 'Add the MCP server',
        description:
          'Add @microlink/mcp to the MCP config of your AI client with npx as the command and your Microlink API key in the MICROLINK_API_KEY environment variable.'
      },
      {
        title: 'Ask for a post by its URL',
        description:
          'Paste a YouTube, Instagram, X or TikTok link. The agent calls microlink_markdown for transcripts and post text, and microlink_metadata for author, date, caption and image.'
      },
      {
        title: 'Reuse the calls in code',
        description:
          'Call the markdown and metadata methods of the SDK with the same URLs to get the same results outside the agent.'
      },
      {
        title: 'Check the result',
        description:
          'Read the result under data. Confirm the author on a metadata result, and the expected text on a Markdown one, before the agent quotes or stores the post.'
      }
    ]
  }
}
