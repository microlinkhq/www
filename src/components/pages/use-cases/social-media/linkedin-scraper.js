import { CACHE_TTL_RANGE } from '../../../../helpers/plan-timeouts'

const COMPANY_URL = 'https://www.linkedin.com/company/nasa/'

export const CONTENT = {
  slug: 'social-media/linkedin-scraper',
  head: {
    title: 'LinkedIn scraper: company pages and profiles from a URL',
    description:
      'Send the URL of a public LinkedIn company page, profile or post and get Markdown and JSON back. No LinkedIn account, no cookies, one URL per request.'
  },
  hero: {
    title: 'Scrape LinkedIn company pages, profiles and posts from a URL',
    intro:
      'Send the URL of a public company page, profile or post to this LinkedIn scraper and get the page back as Markdown, with its main fields as JSON, in one API call. The scope is one public URL per request. It does not search for people, it does not read Sales Navigator, it returns no emails or phone numbers, and it sees only the posts the public page shows, not the full history. The request never signs in, so no LinkedIn account and no cookie is involved.',
    cta: { label: 'Start with the Markdown API', href: '/markdown' }
  },
  problem: {
    eyebrow: 'The problem',
    title: 'LinkedIn scraping usually runs through your own account',
    paragraphs: [
      'You have a LinkedIn URL and you need what is on it: how many followers a company has, what it says about itself, what it posted this week. LinkedIn shows a good part of that to visitors who are not signed in, but it answers automated traffic with its sign-in wall.',
      'The usual LinkedIn data scraper is a browser extension or a script that works from inside a logged-in session, so it asks for your account or its session cookie. LinkedIn’s help pages say that members who use such tools risk having their accounts restricted or shut down. The official API is the other route, and its documentation says most permissions and partner programs require explicit approval from LinkedIn.',
      'Microlink reads the public page instead, the one a visitor without an account gets. The [Markdown API](/markdown) returns everything the page shows as text, the [Metadata API](/metadata) returns the normalized fields, and with any API key, the free one included, the [built-in proxy](/features/proxy) resolves on its own when LinkedIn pushes back.'
    ]
  },
  how: {
    title: 'How to scrape LinkedIn from a public URL',
    intro:
      'On LinkedIn the detail lives in the page body, not in its meta tags, so the main call is the one from the [URL to Markdown guide](/docs/guides/content-conversion/url-to-markdown). The example works as a LinkedIn company scraper. A profile or a post URL takes the same two calls, and the [LinkedIn profile scraper](/use-cases/social-media/linkedin-profile-scraper) page adds rules for single fields.',
    steps: [
      {
        label: '1 · The page as Markdown',
        sdk: `const page = await microlink.markdown('${COMPANY_URL}')`,
        note: '[markdown](/docs/sdk/methods/markdown) resolves to a string with everything the public page shows. For a company that is the industry, headquarters and follower count, the About section, the locations, affiliated and similar pages and the latest updates.'
      },
      {
        label: '2 · The normalized fields',
        sdk: `const { author, description, image, url } =
  await microlink.metadata('${COMPANY_URL}')`,
        note: 'On a company page, author is the company name, description opens with the follower count and the tagline, image is the 200×200 logo and url is the canonical address to deduplicate on.'
      },
      {
        label: '3 · Both in one request, in any language',
        request: {
          url: COMPANY_URL,
          params: { data: { markdown: { attr: 'markdown' } } },
          pro: true
        },
        note: 'The [data parameter](/docs/api/parameters/data) adds the Markdown next to the normalized fields, and in this form the Markdown opens with a front matter block that repeats them. It targets the pro endpoint, so the proxy that comes with every API key is available.'
      },
      {
        label: '4 · The JSON that comes back',
        language: 'json',
        code: `{
  "status": "success",
  "data": {
    "title": "NASA - National Aeronautics and Space Administration | LinkedIn",
    "author": "NASA - National Aeronautics and Space Administration",
    "description": "National Aeronautics and Space Administration | 7,168,012 followers on LinkedIn. Explore the universe and discover our home planet with the official NASA page on LinkedIn. | For more than 60 years, NASA has been breaking barriers to achieve the seemingly impossible…",
    "url": "https://www.linkedin.com/company/nasa",
    "publisher": "linkedin.com",
    "image": {
      "url": "https://media.licdn.com/dms/image/v2/C4D0BAQGRBHWCcaAqGg/company-logo_200_200/company-logo_200_200/0/1630507197379/nasa_logo?e=2147483647&v=beta&t=ie21MrZfryqBGnpiqx3lblpWFpcLLjKyiX8XWC_CXpI",
      "type": "jpg",
      "width": 200,
      "height": 200
    },
    "markdown": "…"
  }
}`,
        note: 'A real response for the example page, trimmed to the fields this page uses. The description is shortened here and the Markdown string is shown in the next step.'
      },
      {
        label: '5 · The Markdown, trimmed',
        language: 'markdown',
        code: `…

## Aviation and Aerospace Component Manufacturing

### Washington, DC 7,168,012 followers

#### Explore the universe and discover our home planet with the official NASA page on LinkedIn.

…

## About us

For more than 60 years, NASA has been breaking barriers to achieve the seemingly impossible…

…

Headquarters
Washington, DC

Type
Government Agency

…

## Locations

- Primary

  300 E Street SW

  Washington, DC 20546, US

…

## Updates

…

  1d

…

  "It’s like having a well-educated scientist on hand who can quickly get up to speed on any niche topic." In the latest episode of our Curious Universe podcast, Mike Barker, NASA lunar scientist, and Gabby Nyirjesy of IBM talk about how they worked together…

  [38 Comments](https://www.linkedin.com/signup/cold-join?…)

…

## Affiliated pages

- ### [NASA Goddard Space Flight Center](https://www.linkedin.com/company/nasa-goddard-space-flight-center?trk=affiliated-pages)

  Defense & Space

  Greenbelt, MD

…`,
        note: 'The same real response, cut from about 800 lines to its section headings with one item under each. A line that holds only “…” marks removed lines, and a “…” inside a line marks where that line was cut. The full string has 20 updates, each with its text, its age and its comment count.'
      }
    ],
    params: [
      {
        name: 'data',
        href: '/docs/api/parameters/data',
        note: 'data.markdown.attr=markdown asks for the page body as Markdown next to the normalized fields.'
      },
      {
        name: 'meta',
        href: '/docs/api/parameters/meta',
        note: 'false skips the normalized fields and the front matter, and returns the Markdown alone. Default true.'
      },
      {
        name: 'proxy',
        href: '/docs/api/parameters/proxy',
        note: 'Automatic with any API key, no value needed. It resolves only when LinkedIn blocks the direct request.'
      },
      {
        name: 'force',
        href: '/docs/api/parameters/force',
        note: 'Skips the cache and reads the page again, for the times a response comes back empty.'
      },
      {
        name: 'ttl',
        href: '/docs/api/parameters/ttl',
        note: `Responses are cached for 24 hours by default. Set it from ${CACHE_TTL_RANGE} to match how often the page changes.`
      }
    ],
    outro:
      'A page that does not exist does not raise an error. For a company slug that is not there the request succeeds, title is just “LinkedIn”, author is null and the Markdown is LinkedIn’s page-not-found text. A missing profile comes back with the title “Profile Not Found | LinkedIn” and author set to null. Check author before you store anything.'
  },
  why: {
    title: 'Why read the public page instead of a LinkedIn data API',
    intro:
      'When the job is reading one public page, the page already has the answer. The rest is an account to protect or a partner program to get into.',
    cards: [
      {
        kicker: 'No account, no cookies',
        title: 'Your LinkedIn profile is never part of the request.',
        body: 'The request is made as a visitor who is not signed in. There is no login, no session cookie to copy out of your browser and no extension running under your name, so nothing ties the request to your own profile. The only credential is your Microlink API key, and the free one is enough to make the first request.',
        note: 'The page comes back in the same shape as any other URL, so it drops into the pipeline you already use to turn a [website into JSON](/use-cases/scraping/website-to-json) or to read other [sites that block bots](/use-cases/website-metadata/blocked-sites).'
      },
      {
        kicker: 'No partner approval',
        title: 'One API key instead of an app review.',
        body: 'The official LinkedIn API runs on OAuth 2.0, and its documentation says most permissions and partner programs require explicit approval from LinkedIn. The permissions open to every developer return the name, headline and photo of the member who signs in, and the Profile API is restricted to developers approved by LinkedIn. Organizations are looked up by ID or vanity name, not by the URL you hold.',
        note: 'The same call reads posts on other networks, for example to [scrape tweets from a URL](/use-cases/social-media/scrape-tweets). To see how a link will unfurl when someone shares it on LinkedIn, use the [LinkedIn Post Inspector](/tools/linkedin-post-inspector).'
      },
      {
        kicker: 'Markdown first',
        title: 'The whole public page, ready for a model.',
        body: 'Followers, About, locations and recent updates arrive as one Markdown string with headings, so you can pass it to a model or split it by section without writing selectors. Repeated requests for the same page are served from cache without counting against your quota.',
        note: 'When not to: people search, Sales Navigator, emails or phone numbers, connection lists, the full post history of a page, or anything LinkedIn shows only after sign-in. This call reads one public URL. For feeding the result to a model, see [web pages as LLM context](/use-cases/website-to-markdown/llm-context).'
      }
    ]
  },
  faq: [
    {
      question:
        'Is there a LinkedIn scraper API that works without an account?',
      answer:
        'Yes, for public pages. Send the URL of a company page, a profile or a post to Microlink and the content comes back as Markdown and JSON. The request never signs in, so it needs no LinkedIn account, no cookies and no OAuth app. The only credential is your Microlink API key.'
    },
    {
      question: 'What does each type of LinkedIn URL return?',
      answer: [
        'A company page (/company/) returns the name, follower count, About, industry, size, headquarters, locations, affiliated and similar pages and its latest updates with their text, age and comment count. The updates come without their own URLs.',
        'A profile (/in/) returns the name, headline, location, follower count, About, experience, education, the articles the person wrote and their recent activity with links to the posts.',
        'A post (/posts/) returns the author, the text, the date, the comment count and the first comments the public page shows. The [LinkedIn post scraper](/use-cases/social-media/linkedin-post-scraper) page covers posts and articles.',
        'A job posting (/jobs/view/) returns the title, company, location, how long ago it was posted, seniority level, employment type, industry and the full description, all in the Markdown. The [LinkedIn jobs scraper](/use-cases/social-media/linkedin-jobs-scraper) page covers postings and job search URLs.'
      ]
    },
    {
      question: 'Do I need an API key for LinkedIn scraping?',
      answer:
        'Use one. LinkedIn sends automated traffic to its sign-in wall, and the proxy that gets past it resolves only on requests that carry an API key. The free key includes it, so you can test the whole flow before you pick a paid plan.'
    },
    {
      question: 'Can I scrape LinkedIn search results or a full post history?',
      answer:
        'No. Each request reads one public URL and returns what that page shows to a visitor who is not signed in. People search, Sales Navigator, connection lists, emails and phone numbers sit behind a login and are out of scope. A company page shows its latest updates, 20 on the example above, and there is no way to page back through older ones.'
    },
    {
      question: 'Is it legal to scrape LinkedIn?',
      answer: [
        'It depends on what you collect, why, and the law that applies to you, so treat this as context and not as legal advice. The request reads only what LinkedIn serves to a visitor who is not signed in, and it never logs in to an account. LinkedIn’s User Agreement still applies to visitors as well as members, and it prohibits using software or scripts to scrape or copy profiles and other data from its services. Its crawling terms prohibit automated crawling without LinkedIn’s express permission. Read both before you build on this.',
        'LinkedIn profiles are personal data. A name, a job history and a photo identify a real person, so collecting and storing them falls under the data protection law that applies to you, such as the GDPR. You are responsible for how you use the result.'
      ]
    }
  ],
  cta: {
    headlinePrefix: 'Ready to read',
    headlineAccent: 'LinkedIn pages as Markdown',
    body: 'Company pages, profiles and posts from their public URL, with no LinkedIn account and no cookies. Get your free API key and read your first page today.',
    href: '/markdown',
    label: 'Read a LinkedIn page'
  },
  howTo: {
    name: 'How to scrape a public LinkedIn page from its URL',
    steps: [
      {
        title: 'Request the page as Markdown',
        description:
          'Call the markdown method with the LinkedIn URL and your API key. It resolves to a string with everything the public page shows.'
      },
      {
        title: 'Request the normalized fields',
        description:
          'Call the metadata method with the same URL to get the author, description, image and canonical URL.'
      },
      {
        title: 'Call both in one request as a URL',
        description:
          'Request the pro endpoint with url and data.markdown.attr set to markdown, sending your API key in the x-api-key header.'
      },
      {
        title: 'Read the JSON',
        description:
          'Read author, description, image and url from the data object, and confirm author is present before using the result.'
      },
      {
        title: 'Read the Markdown',
        description:
          'Read data.markdown and split it by its headings: About us, Locations, Updates, Affiliated pages and Similar pages on a company page.'
      }
    ]
  }
}
