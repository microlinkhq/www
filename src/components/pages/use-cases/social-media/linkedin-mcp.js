const PROFILE_URL = 'https://www.linkedin.com/in/williamhgates/'
const COMPANY_URL = 'https://www.linkedin.com/company/nasa/'
const JOB_URL =
  'https://www.linkedin.com/jobs/view/senior-mechanical-engineer-fitness-at-garmin-4473518323'
const POST_URL =
  'https://www.linkedin.com/posts/williamhgates_an-open-letter-to-congress-activity-7534539015228895233-jUNZ'

export const CONTENT = {
  slug: 'social-media/linkedin-mcp',
  head: {
    title: 'LinkedIn MCP server: profiles, jobs and posts',
    description:
      'Connect one MCP server and let your AI agent read public LinkedIn profiles, company pages, job postings and posts from their URLs. No LinkedIn account.'
  },
  hero: {
    title: 'Give your AI agent LinkedIn data with an MCP server',
    intro:
      'This LinkedIn MCP setup is one server and one key: add @microlink/mcp to your AI client with a Microlink API key, paste a LinkedIn link, and the agent gets the public profile, company page, job posting or post back as Markdown or JSON. The scope is one public URL per tool call. It does not search for people, it does not read Sales Navigator, it returns no emails or phone numbers and no full post history, and it cannot post, message or connect. The server never signs in to LinkedIn, so your account and its cookies stay out of the agent.',
    cta: { label: 'Set up the MCP server', href: '/integrations/mcp' }
  },
  problem: {
    eyebrow: 'The problem',
    title: 'Most LinkedIn MCP servers run on your own account',
    paragraphs: [
      'You paste a LinkedIn link into your assistant and ask who this person is, what the company does or what the job requires. The model cannot open it: LinkedIn sends automated traffic to its sign-in wall.',
      'The LinkedIn MCP servers that get past the wall usually do it as you. They ask for the session cookie of your account or an OAuth login, and then an agent browses LinkedIn under your name. LinkedIn’s help pages say members who use automation tools risk having their accounts restricted or shut down. The official API is the other route, and its documentation says most permissions and partner programs require explicit approval.',
      'The Microlink MCP server exposes the [Microlink API](/integrations/mcp) as tools. The agent passes the URL, the server reads the page a visitor without an account gets, and the [built-in proxy](/features/proxy) resolves on its own when LinkedIn pushes back. The only credential is your Microlink API key.'
    ]
  },
  how: {
    title: 'How to connect a LinkedIn MCP server to your agent',
    intro:
      'The server runs over stdio: your AI client starts it with npx and talks to it through standard input and output. It needs Node.js 24 or newer. The [MCP integration guide](/integrations/mcp) has the setup for each client.',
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
        note: 'This is the block for Claude Desktop and Cursor. The server reads the key from MICROLINK_API_KEY, and every tool also accepts an apiKey argument that takes precedence for that call. No LinkedIn credential goes in this file.'
      },
      {
        label: '2 · One tool call per kind of LinkedIn URL',
        language: 'json',
        code: `[
  { "name": "microlink_metadata", "arguments": { "url": "${PROFILE_URL}" } },
  { "name": "microlink_markdown", "arguments": { "url": "${COMPANY_URL}" } },
  { "name": "microlink_markdown", "arguments": { "url": "${JOB_URL}" } },
  { "name": "microlink_metadata", "arguments": { "url": "${POST_URL}" } }
]`,
        note: 'You ask in plain language and the agent picks these calls. microlink_metadata returns the short fields: name, headline and avatar of a profile, or author, text and date of a post. microlink_markdown returns the whole public page: experience and education on a profile, followers and updates on a company page, the description on a job posting, the first comments on a post.'
      },
      {
        label: '3 · The same calls with the SDK',
        sdk: `const [profile, company, job, post] = await Promise.all([
  microlink.metadata('${PROFILE_URL}'),
  microlink.markdown('${COMPANY_URL}'),
  microlink.markdown('${JOB_URL}'),
  microlink.metadata('${POST_URL}')
])`,
        note: 'Each tool wraps the SDK method of the same name, with the same inputs and the same result. When the flow moves from a chat into your own code, [markdown](/docs/sdk/methods/markdown) and [metadata](/docs/sdk/methods/metadata) return exactly what the agent saw.'
      },
      {
        label: '4 · What the agent gets back',
        language: 'json',
        code: `{
  "microlink_metadata (profile)": {
    "data": {
      "title": "Bill Gates - Chair, Gates Foundation and Founder, Breakthrough Energy | LinkedIn",
      "author": "Bill Gates"
    }
  },
  "microlink_markdown (company)": {
    "data": "… ## Aviation and Aerospace Component Manufacturing\\n\\n### Washington, DC 7,168,009 followers\\n\\n#### Explore the universe and discover our home planet with the official NASA page on LinkedIn. …"
  },
  "microlink_markdown (job)": {
    "data": "… ## Senior Mechanical Engineer - Fitness\\n\\n#### Garmin Olathe, KS 5 hours ago Be among the first 25 applicants … - ### Seniority level\\n\\n  Mid-Senior level …"
  },
  "microlink_metadata (post)": {
    "data": {
      "title": "An open letter to Congress | Bill Gates | 251 comments",
      "author": "Bill Gates",
      "date": "2026-12-04T08:48:06.195Z"
    }
  }
}`,
        note: 'Real tool results for the example URLs, labeled by call and trimmed: a “…” marks where a string was cut. Every tool returns its result under data. The per-page guides show the full shape of each one, starting with the [LinkedIn scraper for public pages](/use-cases/social-media/linkedin-scraper).'
      }
    ],
    params: [
      {
        name: 'force',
        href: '/docs/api/parameters/force',
        note: 'Skips the cache and reads the page again. Tell the agent to repeat a call with force set to true when a job posting comes back empty.'
      },
      {
        name: 'proxy',
        href: '/docs/api/parameters/proxy',
        note: 'Automatic with any API key, no value needed. It is what gets the calls past LinkedIn’s sign-in wall.'
      },
      {
        name: 'filter',
        href: '/docs/api/parameters/filter',
        note: 'Ask the agent to keep only the fields it needs, for example author and date, to keep tool results short in its context.'
      },
      {
        name: 'data',
        href: '/docs/api/parameters/data',
        note: 'Custom rules on microlink_metadata and microlink_extract, such as the headline, location and follower count of a profile.'
      },
      {
        name: 'ttl',
        href: '/docs/api/parameters/ttl',
        note: 'Results are cached for 24 hours by default, so an agent that rereads the same link gets the cached answer.'
      }
    ],
    outro:
      'A page that does not exist does not raise an error. A microlink_metadata call succeeds with a generic title such as “LinkedIn” or “Profile Not Found | LinkedIn” and author set to null, so tell the agent to check author before it quotes a profile or a post. A microlink_markdown result is plain text with no author field: tell the agent to check that it holds what it asked for, such as the job title or the company name. Job postings need one more check: while writing this page, microlink_metadata returned a job with title set to the last part of its URL and every other field null, twice. microlink_markdown on the same posting returned it whole. The [LinkedIn jobs scraper](/use-cases/social-media/linkedin-jobs-scraper) page explains the retry.'
  },
  why: {
    title: 'Why a LinkedIn MCP server that never logs in',
    intro:
      'An agent that reads LinkedIn links needs the page, not your identity. The [AI agents guide](/use-cases/industries/ai-agents) covers the rest of the pipeline.',
    cards: [
      {
        kicker: 'No account, no cookies',
        title: 'Your LinkedIn profile is never part of the request.',
        body: 'There is no session cookie in the config and no OAuth window to approve. The server asks for the page as a visitor who is not signed in, so no tool call is made in your name and the agent has nothing it could use to post, message or connect. The only credential is your Microlink API key, and the free one is enough to try every kind of URL.',
        note: 'What comes back for each kind of page is documented field by field: [profiles](/use-cases/social-media/linkedin-profile-scraper) and [posts and articles](/use-cases/social-media/linkedin-post-scraper).'
      },
      {
        kicker: 'Starts from the link',
        title: 'The URL in the chat is the whole input.',
        body: 'People paste links. Every tool takes the LinkedIn URL as it is, a profile, a company page, a job posting, a job search, a post or an article. The metadata tool returns the canonical URL with its result, and the Markdown tool returns the text of the page. A job search URL returns the 60 postings the public page lists, each with its link, so the agent can open the ones that matter.',
        note: 'The Markdown of a profile or a company page is long. To keep it useful in a prompt, see [web pages as LLM context](/use-cases/website-to-markdown/llm-context).'
      },
      {
        kicker: 'More than LinkedIn',
        title: 'The same server reads the rest of the web.',
        body: 'The tools are not built for one site. The agent that reads a profile can open the company’s own website, turn an article into Markdown, take a screenshot or generate a PDF, with the same key and the same cache, and cache hits do not count against your quota.',
        note: 'When not to: people search, Sales Navigator, emails or phone numbers, connection lists, a full post history, or any action on LinkedIn such as posting, messaging or applying. Each call reads one public URL. For YouTube, Instagram, TikTok and X, see the [social media MCP server](/use-cases/social-media/social-media-mcp).'
      }
    ]
  },
  faq: [
    {
      question: 'How do I add a LinkedIn MCP server to Claude or Cursor?',
      answer:
        'Add @microlink/mcp to the MCP config of your client with npx as the command and your Microlink API key in MICROLINK_API_KEY, then restart the client. Paste a LinkedIn URL and ask about it. The [MCP integration guide](/integrations/mcp) has the exact block for Claude Code, Cursor, VS Code and other clients.'
    },
    {
      question: 'Does this LinkedIn MCP need my LinkedIn login or cookies?',
      answer:
        'No. The server reads what LinkedIn shows to a visitor who is not signed in, so there is no LinkedIn account, no li_at cookie and no OAuth app in the setup. That also sets the limit: it sees public profiles, company pages, job postings and posts, and nothing that LinkedIn shows only after sign-in.'
    },
    {
      question: 'Which MCP tools return LinkedIn data?',
      answer:
        'microlink_markdown and microlink_metadata, checked on a profile, a company page, a job posting and a post with @microlink/mcp 2.11.0. microlink_markdown also returned a job search and an article. On job postings prefer microlink_markdown: the metadata of a posting has no author and sometimes comes back empty. microlink_extract takes the custom data rules, for single fields such as a profile’s follower count.'
    },
    {
      question: 'Do I need an API key for the LinkedIn MCP server?',
      answer:
        'Use one. Without a key the server calls the keyless endpoint, which has no proxy, so a request that LinkedIn blocks fails. Set MICROLINK_API_KEY in the server config or pass apiKey in a call. The free key includes the proxy.'
    },
    {
      question: 'Is it legal for an AI agent to read LinkedIn pages?',
      answer: [
        'It depends on what the agent collects, why, and the law that applies to you, so treat this as context and not as legal advice. The server reads only what LinkedIn serves to a visitor who is not signed in, and it never logs in to an account. LinkedIn’s User Agreement still applies to visitors as well as members, and it prohibits using software, scripts or bots to scrape or copy profiles and other data from its services. Read it before you build on this.',
        'Profiles, posts and comments are personal data: they identify real people. What your agent stores or does with them falls under the data protection law that applies to you, such as the GDPR, and you are responsible for it.'
      ]
    }
  ],
  cta: {
    headlinePrefix: 'Ready to give your agent',
    headlineAccent: 'LinkedIn pages',
    body: 'Public profiles, company pages, job postings and posts through one MCP server and one API key, with no LinkedIn account. Get your free key and connect it today.',
    href: '/integrations/mcp',
    label: 'Connect the server'
  },
  howTo: {
    name: 'How to read LinkedIn pages from an AI agent over MCP',
    steps: [
      {
        title: 'Add the MCP server',
        description:
          'Add @microlink/mcp to the MCP config of your AI client with npx as the command and your Microlink API key in the MICROLINK_API_KEY environment variable.'
      },
      {
        title: 'Ask about a LinkedIn URL',
        description:
          'Paste the link to a public profile, company page, job posting or post. The agent calls microlink_metadata for the short fields and microlink_markdown for the whole page.'
      },
      {
        title: 'Reuse the calls in code',
        description:
          'Call the markdown and metadata methods of the SDK with the same URLs to get the same results outside the agent.'
      },
      {
        title: 'Check the result',
        description:
          'Read the result under data. Confirm the author on a metadata result and the expected content on a Markdown one, and repeat a job posting call with force when it comes back empty.'
      }
    ]
  }
}
