import { CACHE_TTL_RANGE } from '../../../../helpers/plan-timeouts'

const SEARCH_URL =
  'https://www.linkedin.com/jobs/search?keywords=engineer&location=United%20States'
const JOB_URL =
  'https://www.linkedin.com/jobs/view/senior-mechanical-engineer-fitness-at-garmin-4473518323'

export const CONTENT = {
  slug: 'social-media/linkedin-jobs-scraper',
  head: {
    title: 'LinkedIn jobs scraper: job postings from a URL',
    description:
      'Send a LinkedIn job search URL and get 60 postings with their links, or send a job URL and get the full posting as Markdown. No LinkedIn account.'
  },
  hero: {
    title: 'Scrape LinkedIn job postings from a search or job URL',
    intro:
      'This LinkedIn jobs scraper takes two kinds of public URL. A job search URL returns the 60 postings LinkedIn shows a visitor, each with its link, and a job URL returns the title, company, location, seniority, employment type, industry and the full description, all as Markdown. The scope is one public URL per request. A search URL does not page past those 60 results, the applicant list and the recruiter’s contact details are not on the page, and there is no people search, no Sales Navigator, no emails or phone numbers and no history of closed postings. The request never signs in, so no LinkedIn account is involved.',
    cta: { label: 'Start with the Markdown API', href: '/markdown' }
  },
  problem: {
    eyebrow: 'The problem',
    title: 'LinkedIn has no jobs API for reading postings',
    paragraphs: [
      'You want the openings for a role in a city, or the full text of one posting, in a form your code or a model can read. LinkedIn shows both to visitors without an account, but it answers automated traffic with its sign-in wall, and a job page often comes back empty on the first try.',
      'The usual LinkedIn job scraper is a script or an actor that drives a logged-in session, so it needs an account or its cookie, and LinkedIn’s help pages say members who use such tools risk having their accounts restricted or shut down. The official Job Posting API goes the other way: its documentation describes it as the way for applicant tracking systems to post jobs to LinkedIn, and it is restricted to developers LinkedIn has approved.',
      'Microlink reads the public page instead. The [Markdown API](/markdown) returns the search results or the posting as text with headings, and with any API key, the free one included, the [built-in proxy](/features/proxy) resolves on its own when LinkedIn pushes back. When a response does come back empty, the [force parameter](/docs/api/parameters/force) reads the page again.'
    ]
  },
  how: {
    title: 'How to scrape LinkedIn jobs from a search URL',
    intro:
      'The job has two calls: one for the list and one per posting. Both are the call from the [URL to Markdown guide](/docs/guides/content-conversion/url-to-markdown). Company pages, profiles and posts are covered by the [LinkedIn scraper for public pages](/use-cases/social-media/linkedin-scraper).',
    steps: [
      {
        label: '1 · The search results as Markdown',
        sdk: `const list = await microlink.markdown('${SEARCH_URL}')

const JOB_LINK = /\\]\\((https:\\/\\/www\\.linkedin\\.com\\/jobs\\/view\\/[^?)]+)/g

const jobUrls = Array.from(
  new Set(Array.from(list.matchAll(JOB_LINK), ([, url]) => url))
)`,
        note: '[markdown](/docs/sdk/methods/markdown) resolves to a string with one list item per posting: the link, the title, the company, the location and how long ago it was posted. The regular expression keeps the job URLs without their tracking query. The Set removes repeats, because the page can list the same posting twice.'
      },
      {
        label: '2 · One posting, with a retry',
        sdk: `const job =
  (await microlink.markdown('${JOB_URL}')) ??
  (await microlink.markdown('${JOB_URL}', { force: true }))`,
        note: 'A job URL sometimes comes back empty: the request succeeds and the Markdown is null. That happened several times while writing this page. Check for null and repeat with force, which skips the cache and reads the page again.'
      },
      {
        label: '3 · The posting in any language',
        request: {
          url: JOB_URL,
          params: { data: { markdown: { attr: 'markdown' } } },
          pro: true
        },
        note: 'The [data parameter](/docs/api/parameters/data) adds the Markdown next to the normalized fields. It targets the pro endpoint, so the proxy that comes with every API key is available. Add force=true to the query when markdown is null.'
      },
      {
        label: '4 · The JSON that comes back',
        language: 'json',
        code: `{
  "status": "success",
  "data": {
    "title": "Senior Mechanical Engineer - Fitness at Garmin …",
    "description": "Apply for Senior Mechanical Engineer - Fitness at Garmin in Olathe, KS. Full-time Mid-Senior level role. See responsibilities, qualifications, and similar jobs on LinkedIn.",
    "url": "${JOB_URL}",
    "publisher": "linkedin.com",
    "date": "2026-10-20T00:00:00.000Z",
    "author": null,
    "markdown": "…"
  }
}`,
        note: 'A real response for the example posting, trimmed to the fields this page uses. The title is cut here with “…”. author is null on every posting, so the company comes from the title or from the Markdown. date is the day the posting was first listed, which can be older than the “5 hours ago” the page shows for a reposted job.'
      },
      {
        label: '5 · The search Markdown, trimmed',
        language: 'markdown',
        code: `…

## 11,000+ Engineer Jobs in United States

- [System Safety Engineer](https://www.linkedin.com/jobs/view/system-safety-engineer-at-american-honda-motor-company-inc-4484702068?position=1&pageNum=0&refId=…)
  ### System Safety Engineer

  #### American Honda Motor Company, Inc.

  Greensboro, NC
  Actively Hiring

  3 weeks ago

- [Mechanical Engineer I](https://www.linkedin.com/jobs/view/mechanical-engineer-i-at-zachry-group-4492715825?position=2&pageNum=0&refId=…)
  ### Mechanical Engineer I

  #### Zachry Group

  Omaha, NE
  Be an early applicant

  2 weeks ago

…

You've viewed all jobs for this search

…`,
        note: 'The real response for the search URL in step 1, cut from about 870 lines to its heading and the first two postings. A line that holds only “…” marks removed lines, and a “…” inside a line marks where that line was cut. The full string holds 60 different postings in this shape.'
      },
      {
        label: '6 · The posting Markdown, trimmed',
        language: 'markdown',
        code: `…

## Senior Mechanical Engineer - Fitness

#### Garmin Olathe, KS 5 hours ago Be among the first 25 applicants See who Garmin has hired for this role

…

We are seeking a full-time **Senior Mechanical Engineer** on the **Fitness Product team** at Garmin's U.S. headquarters in the Greater Kansas City area. …

…

- Bachelor’s Degree in Mechanical Engineering AND a minimum of 5 years relevant experience OR an equivalent combination of education and experience

…

- ### Seniority level

  Mid-Senior level

- ### Employment type

  Full-time

- ### Industries

  Computers and Electronics Manufacturing

…

## Similar jobs

- [Technical Lead Mechanical Engineer - Fitness](https://www.linkedin.com/jobs/view/technical-lead-mechanical-engineer-fitness-at-garmin-4456774901?refId=…)
  ### Technical Lead Mechanical Engineer - Fitness

  #### Garmin

  Olathe, KS

  1 month ago

…`,
        note: 'The real response for the example posting, cut from about 600 lines with the same markers. The full string carries the whole description with its lists, and LinkedIn’s “Similar jobs”, “People also viewed” and “Similar Searches” blocks, which you will usually drop or use to discover more postings.'
      }
    ],
    params: [
      {
        name: 'data',
        href: '/docs/api/parameters/data',
        note: 'data.markdown.attr=markdown asks for the page body as Markdown next to the normalized fields.'
      },
      {
        name: 'force',
        href: '/docs/api/parameters/force',
        note: 'Skips the cache and reads the page again. Use it when a job URL returns markdown as null.'
      },
      {
        name: 'meta',
        href: '/docs/api/parameters/meta',
        note: 'false skips the normalized fields and returns the Markdown alone. Default true.'
      },
      {
        name: 'proxy',
        href: '/docs/api/parameters/proxy',
        note: 'Automatic with any API key, no value needed. It resolves only when LinkedIn blocks the direct request.'
      },
      {
        name: 'ttl',
        href: '/docs/api/parameters/ttl',
        note: `Responses are cached for 24 hours by default. Set it from ${CACHE_TTL_RANGE} to match how often you reread a search.`
      }
    ],
    outro:
      'There are two empty answers and neither raises an error. The transient one has title set to the last part of the URL and markdown set to null: repeat it with force. A job ID that does not exist has the title “LinkedIn”, and its Markdown is LinkedIn’s page-not-found text. Treat a posting as read only when the Markdown contains the “Seniority level” heading.'
  },
  why: {
    title: 'Why a LinkedIn jobs scraper that reads the public page',
    intro:
      'A job posting is public by design: the employer wants it read. Reading the page a visitor gets is the short route, and the alternatives start with an account or an approval.',
    cards: [
      {
        kicker: 'No account, no cookies',
        title: 'Your LinkedIn profile is never part of the request.',
        body: 'The request is made as a visitor who is not signed in. There is no login, no session cookie to copy out of your browser and no extension running under your name, so nothing ties the request to your own profile. The only credential is your Microlink API key, and the free one is enough to make the first request.',
        note: 'LinkedIn is one of the [sites that block bots](/use-cases/website-metadata/blocked-sites), so always send the key: the proxy resolves only on requests that carry one.'
      },
      {
        kicker: 'No partner approval',
        title: 'The official jobs API publishes, it does not read.',
        body: 'LinkedIn’s documentation describes its Job Posting API as the way for applicant tracking systems and job distributors to post jobs to LinkedIn on behalf of customers: create, update, close and renew. Its use is restricted to developers approved by LinkedIn, and the page says new partnerships are not being accepted. Those pages document no endpoint for searching or reading listings.',
        note: 'The employer behind a posting has a public company page too. The same call reads its follower count, its About section and its latest updates, and a person’s public page works with the [LinkedIn profile scraper](/use-cases/social-media/linkedin-profile-scraper).'
      },
      {
        kicker: 'Markdown first',
        title: 'A posting a model can read as it is.',
        body: 'The description arrives with its headings, bold labels and lists intact, so you can pass it to a model to pull out skills, salary or remote policy without writing a selector for each employer’s layout. Repeated requests for the same URL are served from cache without counting against your quota.',
        note: 'When not to: more than 60 results per search, filters other than keywords, location and date posted, applicant lists, recruiter emails, closed postings, or anything behind sign-in. To shape a posting into fields, see [website to JSON](/use-cases/scraping/website-to-json).'
      }
    ]
  },
  faq: [
    {
      question: 'Is there a LinkedIn jobs API for reading job postings?',
      answer:
        'Not an official one that is open to every developer. LinkedIn’s Job Posting API is for approved partners to publish jobs, not to read them. Microlink works as a LinkedIn job postings API for the public pages: send a search URL or a job URL with your API key and the content comes back as Markdown and JSON, with no LinkedIn developer app and no OAuth flow.'
    },
    {
      question: 'Which LinkedIn job search filters and pages can I scrape?',
      answer: [
        'Tested on the day this page was written: keywords and location are respected, and so is the date filter (f_TPR=r86400 for the past 24 hours, r604800 for the past week). The remote, experience level, job type and sort parameters (f_WT, f_E, f_JT, sortBy) were ignored: the response was the unfiltered list.',
        'The start parameter is ignored too, so one search URL returns the same 60 postings whatever its value. To cover more ground, send narrower searches: one per city, per keyword or per day. LinkedIn redirects a search to its own landing address, sometimes on a country subdomain, and the response carries that final URL.'
      ]
    },
    {
      question: 'Why does a LinkedIn job URL return null Markdown?',
      answer:
        'LinkedIn sometimes serves an empty shell to the first request. The call still succeeds: title is the last part of the URL, description and date are null, and markdown is null. It is transient. Repeat the request with force=true, which skips the cache and reads the page again, and check that the Markdown is a string before you store it.'
    },
    {
      question: 'Do I need an API key to scrape LinkedIn jobs?',
      answer:
        'Use one. LinkedIn sends automated traffic to its sign-in wall, and the proxy that gets past it resolves only on requests that carry an API key. The free key includes it, so you can test a search and a posting before you pick a paid plan.'
    },
    {
      question: 'Is it legal to scrape LinkedIn job postings?',
      answer: [
        'It depends on what you collect, why, and the law that applies to you, so treat this as context and not as legal advice. The request reads only what LinkedIn serves to a visitor who is not signed in, and it never logs in to an account. LinkedIn’s User Agreement still applies to visitors as well as members, and it prohibits using software or scripts to scrape or copy data from its services. Its crawling terms prohibit automated crawling without LinkedIn’s express permission. Read both before you build on this.',
        'A posting is written by the employer, and it can name a recruiter or a hiring manager, which is personal data under laws such as the GDPR. You are responsible for how you use the result, including republishing the text of a posting.'
      ]
    }
  ],
  cta: {
    headlinePrefix: 'Ready to read',
    headlineAccent: 'LinkedIn job postings',
    body: 'Search results and full postings from their public URL, as Markdown, with no LinkedIn account and no cookies. Get your free API key and read your first posting today.',
    href: '/markdown',
    label: 'Read a job posting'
  },
  howTo: {
    name: 'How to scrape LinkedIn job postings from a search or job URL',
    steps: [
      {
        title: 'Request the search results as Markdown',
        description:
          'Call the markdown method with a LinkedIn job search URL and your API key, then collect the links that contain /jobs/view/ and remove the repeats.'
      },
      {
        title: 'Request one posting, with a retry',
        description:
          'Call the markdown method with a job URL. If it resolves to null, call it again with force set to true.'
      },
      {
        title: 'Call the posting as a URL',
        description:
          'Request the pro endpoint with url and data.markdown.attr set to markdown, sending your API key in the x-api-key header.'
      },
      {
        title: 'Read the JSON',
        description:
          'Read title, description, date and url from the data object, and confirm markdown is not null.'
      },
      {
        title: 'Read the search Markdown',
        description:
          'Each list item holds the link, the title, the company, the location and the age of one posting.'
      },
      {
        title: 'Read the posting Markdown',
        description:
          'Read the description and the Seniority level, Employment type and Industries headings, and drop the Similar jobs block.'
      }
    ]
  }
}
