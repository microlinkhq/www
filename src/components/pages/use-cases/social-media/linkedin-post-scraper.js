import { CACHE_TTL_RANGE } from '../../../../helpers/plan-timeouts'

const POST_URL =
  'https://www.linkedin.com/posts/williamhgates_an-open-letter-to-congress-activity-7534539015228895233-jUNZ'
const ARTICLE_URL =
  'https://www.linkedin.com/pulse/open-letter-congress-bill-gates-zyote'

export const CONTENT = {
  slug: 'social-media/linkedin-post-scraper',
  head: {
    title: 'LinkedIn post scraper: text, date and comments',
    description:
      'Send the URL of a public LinkedIn post and get the author, text, date, comment count and first comments back, or a whole article. No LinkedIn account.'
  },
  hero: {
    title: 'Scrape LinkedIn posts and articles from a URL',
    intro:
      'Send the URL of one public post to this LinkedIn post scraper and get the author, the text, the exact date and the comment count as JSON, and the post with its first comments as Markdown. An article URL (/pulse/) returns the whole article. The scope is one public URL per request. It returns the 10 or so comments the public page shows and not the rest, it has no list of who reacted and no video file, and it cannot search posts or walk through the full history of an author. The request never signs in, so no LinkedIn account is involved.',
    cta: { label: 'Start with the Metadata API', href: '/metadata' }
  },
  problem: {
    eyebrow: 'The problem',
    title: 'A LinkedIn post scraper usually needs a logged-in session',
    paragraphs: [
      'Someone shares the link to a LinkedIn post and you need what it says, who wrote it and when, to quote it, archive it or hand it to a model. LinkedIn shows a public post to visitors without an account, but it sends automated traffic to its sign-in wall.',
      'Most tools that scrape LinkedIn posts work from inside a logged-in session, so they ask for your account or its session cookie, and LinkedIn’s help pages say members who use them risk having their accounts restricted or shut down. The official API runs on OAuth 2.0, and its documentation says most permissions and partner programs require explicit approval from LinkedIn.',
      'Microlink reads the public post for you, without signing in. The [Metadata API](/metadata) returns the author, the text and the date as fields, and the [Markdown API](/markdown) returns the post, its comment count and the comments the page shows. With any API key, the free one included, the [built-in proxy](/features/proxy) resolves on its own when LinkedIn pushes back.'
    ]
  },
  how: {
    title: 'How to scrape LinkedIn posts from their URL',
    intro:
      'A post takes two calls: one for the fields, as described in the [metadata guide](/docs/guides/metadata), and one for the body. An article takes only the second. The URLs of an author’s recent posts come from their profile, through the [LinkedIn profile scraper](/use-cases/social-media/linkedin-profile-scraper).',
    steps: [
      {
        label: '1 · Author, text and date',
        sdk: `const { author, description, date, image, url } =
  await microlink.metadata('${POST_URL}')`,
        note: 'author is the name of the person or company that posted, description is the text followed by the comment count, date is the exact time of publication and image is the preview picture, 640×360 on the example. url is the canonical address to deduplicate on.'
      },
      {
        label: '2 · The post and its comments',
        sdk: `const post = await microlink.markdown('${POST_URL}')`,
        note: '[markdown](/docs/sdk/methods/markdown) resolves to a string that opens with the author and their headline, then the age of the post, its text, the comment count and the first comments, each with its author, age, text and reaction count.'
      },
      {
        label: '3 · A whole article',
        sdk: `const article = await microlink.markdown('${ARTICLE_URL}')`,
        note: 'An article URL returns the full text with its headings, its links and its quotes, after the author, their headline and the publication day. The metadata call works on it too: title, author, date and a description with the first sentence.'
      },
      {
        label: '4 · Fields and Markdown in one request, in any language',
        request: {
          url: POST_URL,
          params: { data: { markdown: { attr: 'markdown' } } },
          pro: true
        },
        note: 'The [data parameter](/docs/api/parameters/data) adds the Markdown next to the normalized fields. It targets the pro endpoint, so the proxy that comes with every API key is available.'
      },
      {
        label: '5 · The JSON that comes back',
        language: 'json',
        code: `{
  "status": "success",
  "data": {
    "title": "An open letter to Congress | Bill Gates | 274 comments",
    "author": "Bill Gates",
    "description": "Addressing AI should be the highest priority of Congress. Today, I shared a letter outlining seven steps that members can take to harness AI for the benefit and safety of all Americans. | 274 comments on LinkedIn",
    "url": "${POST_URL}",
    "publisher": "LinkedIn",
    "date": "2026-12-04T08:48:06.195Z",
    "image": {
      "url": "https://dms.licdn.com/playlist/vid/v2/D4E12AQHT_tUw78Deug/thumbnail-with-play-button-overlay-low/B4EaI.SzkdKUCM-/0/1796341447961?e=2147483647&v=beta&t=CWE3LiDN5TUIDZioe3q4jcdp0sWVzsSbrXMEY0L-NOk",
      "type": "jpg",
      "width": 640,
      "height": 360
    },
    "markdown": "…"
  }
}`,
        note: 'A real response for the example post, trimmed to the fields this page uses. The comment count sits at the end of title and description, so split on the last “|” to separate it. The Markdown string is shown in the next step.'
      },
      {
        label: '6 · The post Markdown, trimmed',
        language: 'markdown',
        code: `[Bill Gates](https://www.linkedin.com/in/williamhgates?trk=public_post_feed-actor-name) Bill Gates is an Influencer

Chair, Gates Foundation and Founder, Breakthrough Energy

7h

…

Addressing AI should be the highest priority of Congress. Today, I shared a letter outlining seven steps that members can take to harness AI for the benefit and safety of all Americans.

[An open letter to Congress Bill Gates on LinkedIn](https://www.linkedin.com/pulse/open-letter-congress-bill-gates-zyote?trk=public_post_feed-article-content)

[274 Comments](https://www.linkedin.com/signup/cold-join?session_redirect=…)

…

[CashHunter AI](https://www.linkedin.com/company/cashhunter-ai?trk=public_post_comment_actor-name) 6h

…

Imagine losing your job on Friday and needing a law degree by Monday just to understand what money you’re entitled to.

…

[Reply](https://www.linkedin.com/signup/cold-join?session_redirect=…) [14 Reactions](https://www.linkedin.com/signup/cold-join?session_redirect=…)

…

[See more comments](https://www.linkedin.com/signup/cold-join?session_redirect=…)

…`,
        note: 'The same real response, cut from about 145 lines to the post and one of its comments. A line that holds only “…” marks removed lines, and a “…” inside a line marks where that line was cut. The full string holds 9 comments in this shape. The links to LinkedIn’s sign-up page are where the visitor view stops.'
      }
    ],
    params: [
      {
        name: 'data',
        href: '/docs/api/parameters/data',
        note: 'data.markdown.attr=markdown asks for the page body as Markdown next to the normalized fields.'
      },
      {
        name: 'filter',
        href: '/docs/api/parameters/filter',
        note: 'Keep only the fields you read, for example author, description and date, to get a smaller response.'
      },
      {
        name: 'proxy',
        href: '/docs/api/parameters/proxy',
        note: 'Automatic with any API key, no value needed. It resolves only when LinkedIn blocks the direct request.'
      },
      {
        name: 'ttl',
        href: '/docs/api/parameters/ttl',
        note: `Responses are cached for 24 hours by default. Set it from ${CACHE_TTL_RANGE} when you track how the comment count of a post grows.`
      }
    ],
    outro:
      'A post that does not exist does not raise an error. The request succeeds, title is just “LinkedIn”, author and date come back null and the Markdown is LinkedIn’s page-not-found text. A mistyped article URL redirects to LinkedIn’s “Top Content” page, and url in the response ends in /top-content/. Check author and date before you store anything, and compare url with the address you sent.'
  },
  why: {
    title: 'Why read the public post instead of a LinkedIn posts API',
    intro:
      'When the job is reading one public post, the page a visitor gets already has the answer. The other routes start with an account to protect or a program to be approved for.',
    cards: [
      {
        kicker: 'No account, no cookies',
        title: 'Your LinkedIn profile is never part of the request.',
        body: 'The request is made as a visitor who is not signed in. There is no login, no session cookie to copy out of your browser and no extension running under your name, so nothing ties the request to your own profile. The only credential is your Microlink API key, and the free one is enough to make the first request.',
        note: 'Company pages and profiles work the same way, as the [LinkedIn scraper for public pages](/use-cases/social-media/linkedin-scraper) shows. The same call reads one post on X: see how to [scrape tweets from a URL](/use-cases/social-media/scrape-tweets).'
      },
      {
        kicker: 'No partner approval',
        title: 'One API key instead of an approved app.',
        body: 'LinkedIn’s documentation says most permissions and partner programs require explicit approval. The products open to every developer, Sign In with LinkedIn and Share on LinkedIn, return the name, headline and photo of the member who signs in. Here there is no developer app and no OAuth flow: the link someone pasted is the whole input, and the response carries the canonical URL.',
        note: 'To check how a link will look when it is shared in a LinkedIn post, use the [LinkedIn Post Inspector](/tools/linkedin-post-inspector).'
      },
      {
        kicker: 'An exact date',
        title: 'A timestamp, not “2w”.',
        body: 'The page shows relative ages such as “7h” or “2w”. The date field is the full timestamp of publication. On two posts from 2023 and three from the previous weeks it matched, to the second, the time encoded in the activity ID of the URL. Repeated requests for the same post are served from cache without counting against your quota.',
        note: 'When not to: every comment of a post, the list of people who reacted, the total reaction count, the video file, post search, the full history of an author, or posts LinkedIn shows only after sign-in. This call reads one public URL. For feeding articles to a model, see [web pages as LLM context](/use-cases/website-to-markdown/llm-context).'
      }
    ]
  },
  faq: [
    {
      question: 'Is there a LinkedIn posts API that works without OAuth?',
      answer:
        'For public posts, yes. Send the post URL to Microlink with your API key and the author, text, date and comment count come back as JSON, with the post and its first comments as Markdown. It is not the official LinkedIn post API: there is no developer app and no member has to sign in, and in exchange it reads only what the public page shows.'
    },
    {
      question: 'How many comments and reactions does a LinkedIn post return?',
      answer:
        'The comment count of the post, and the comments the public page shows before its “See more comments” link: 8 to 10 on the posts tested, each with its author, age, text and its own reaction count. The total number of reactions on the post is not in the response, and neither is the list of people who reacted.'
    },
    {
      question: 'Can I scrape LinkedIn articles as well as posts?',
      answer:
        'Yes. A /pulse/ URL returns title, author and date as fields and the whole article as Markdown, with its headings and links. The Markdown also carries the text of the video player when the article embeds one, which you will want to strip. A URL that does not match an article redirects to LinkedIn’s “Top Content” page instead of failing.'
    },
    {
      question: 'Is the author field of a LinkedIn post always right?',
      answer:
        'Not always. On six of the seven posts tested, author was the person or company that posted. On one, a post LinkedIn titles “posted on the topic”, it was the name of a commenter. The first line of the Markdown and the handle at the start of the URL slug name the real author, so compare them when the name matters. Always send an API key: without one there is no proxy and LinkedIn answers with its sign-in wall.'
    },
    {
      question: 'Is it legal to scrape LinkedIn posts?',
      answer: [
        'A post and its comments are written by identifiable people. Their names, their words and the links to their profiles are personal data, so collecting, storing or republishing them falls under the data protection law that applies to you, such as the GDPR. The text also belongs to its author. Being publicly visible does not remove either.',
        'The request reads only what LinkedIn serves to a visitor who is not signed in, and it never logs in to an account. LinkedIn’s User Agreement still applies to visitors as well as members. It prohibits using software or scripts to scrape or copy data from its services, and copying or distributing the posts of others without their permission. Read it before you build on this. You are responsible for how you use the result, and this is not legal advice.'
      ]
    }
  ],
  cta: {
    headlinePrefix: 'Ready to read',
    headlineAccent: 'LinkedIn posts from a URL',
    body: 'Author, text, exact date and first comments of any public post, and whole articles as Markdown, with no LinkedIn account. Get your free API key and read your first post today.',
    href: '/metadata',
    label: 'Read a LinkedIn post'
  },
  howTo: {
    name: 'How to scrape a public LinkedIn post from its URL',
    steps: [
      {
        title: 'Request the post fields',
        description:
          'Call the metadata method with the post URL and your API key to get the author, the text, the date, the image and the canonical URL.'
      },
      {
        title: 'Request the post as Markdown',
        description:
          'Call the markdown method with the same URL to get the post, its comment count and the first comments.'
      },
      {
        title: 'Request an article',
        description:
          'Call the markdown method with a /pulse/ URL to get the whole article with its headings.'
      },
      {
        title: 'Call both in one request as a URL',
        description:
          'Request the pro endpoint with url and data.markdown.attr set to markdown, sending your API key in the x-api-key header.'
      },
      {
        title: 'Read the JSON',
        description:
          'Read author, description, date and url from the data object, and confirm author and date are present before using the result.'
      },
      {
        title: 'Read the Markdown',
        description:
          'Read the author line, the text and the comments, and ignore the links to LinkedIn’s sign-up page.'
      }
    ]
  }
}
