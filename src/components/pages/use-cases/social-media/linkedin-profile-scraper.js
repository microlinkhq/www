import { CACHE_TTL_RANGE } from '../../../../helpers/plan-timeouts'

const PROFILE_URL = 'https://www.linkedin.com/in/williamhgates/'

const PERSON =
  'JSON.parse(document.querySelector(\'script[type="application/ld+json"]\').textContent)["@graph"].find(item => item["@type"] === "Person")'

export const CONTENT = {
  slug: 'social-media/linkedin-profile-scraper',
  head: {
    title: 'LinkedIn profile scraper: headline, experience and posts',
    description:
      'Send the URL of a public LinkedIn profile and get the name, headline, location, experience, education and recent activity back. No LinkedIn account.'
  },
  hero: {
    title: 'Scrape LinkedIn profile data: experience, education and activity',
    intro:
      'Send the URL of one public profile to this LinkedIn profile scraper and get the name, headline, location and follower count as JSON, and the experience, education, articles and recent activity as Markdown. It reads what LinkedIn shows to a visitor who is not signed in, one profile per request. It does not search for people, it returns no email or phone number, it cannot list connections, and private profiles stay out of reach.',
    cta: { label: 'Start with the Metadata API', href: '/metadata' }
  },
  problem: {
    eyebrow: 'The problem',
    title: 'A LinkedIn profile scraper should not need your login',
    paragraphs: [
      'You have the link to a public profile and you need what is on it: the name, the current role, where the person is based, where they worked and studied. LinkedIn shows that to visitors without an account, but it sends automated traffic to its sign-in wall.',
      'Tools that scrape LinkedIn profiles usually work from inside a logged-in session, so they ask for your account or its session cookie, and LinkedIn’s help pages say members who use them risk having their accounts restricted or shut down. The official Profile API is restricted to developers approved by LinkedIn, and the permissions open to everyone return only the name, headline and photo of the member who signs in.',
      'Microlink reads the public profile for you, without signing in. The [Metadata API](/metadata) returns the name, headline and avatar, [data rules](/docs/api/parameters/data) add the location and the follower count as their own fields, and the [Markdown API](/markdown) returns the rest of the page as text. With any API key, the free one included, the [built-in proxy](/features/proxy) resolves on its own when LinkedIn pushes back.'
    ]
  },
  how: {
    title: 'How to scrape LinkedIn profiles from their URL',
    intro:
      'A profile takes two calls. The first returns the fields you would put in a table, using the same rules the [metadata guide](/docs/guides/metadata) describes for any URL. The second returns the long sections as Markdown.',
    steps: [
      {
        label: '1 · Name, headline, location and followers',
        sdk: `const { author, headline, location, followers, image } =
  await microlink.metadata('${PROFILE_URL}', {
    data: {
      headline: { selector: '.top-card-layout__headline', attr: 'text' },
      location: {
        evaluate: () =>
          JSON.parse(
            document.querySelector('script[type="application/ld+json"]')
              .textContent
          )['@graph'].find(item => item['@type'] === 'Person').address
            .addressLocality
      },
      followers: {
        evaluate: () =>
          JSON.parse(
            document.querySelector('script[type="application/ld+json"]')
              .textContent
          )['@graph'].find(item => item['@type'] === 'Person')
            .interactionStatistic.userInteractionCount
      }
    }
  })`,
        note: 'author is the name and image is the 200×200 avatar. The headline rule reads the line under the name, and the two [evaluate](/docs/sdk/methods/extract/evaluate) rules read the location and the exact follower count from the structured data LinkedIn embeds in the public profile. The rules follow LinkedIn’s page structure, so check they return a value before you rely on them.'
      },
      {
        label: '2 · Experience, education and activity',
        sdk: `const profile = await microlink.markdown('${PROFILE_URL}')`,
        note: '[markdown](/docs/sdk/methods/markdown) resolves to a string with the About text, the articles the person wrote, their recent activity with links to each post, and the Experience and Education lists with titles, organizations and years.'
      },
      {
        label: '3 · The fields in any language',
        request: {
          url: PROFILE_URL,
          params: {
            data: {
              headline: {
                selector: '.top-card-layout__headline',
                attr: 'text'
              },
              location: { evaluate: `${PERSON}.address.addressLocality` },
              followers: {
                evaluate: `${PERSON}.interactionStatistic.userInteractionCount`
              }
            }
          },
          pro: true
        },
        note: 'The request returns the three rules next to the normalized fields. It targets the pro endpoint, so the proxy that comes with every API key is available when LinkedIn blocks the request.'
      },
      {
        label: '4 · The JSON that comes back',
        language: 'json',
        code: `{
  "status": "success",
  "data": {
    "title": "Bill Gates - Chair, Gates Foundation and Founder, Breakthrough Energy | LinkedIn",
    "author": "Bill Gates",
    "description": "Chair, Gates Foundation and Founder, Breakthrough Energy · Chair of the Gates Foundation. Founder of Breakthrough Energy. Co-founder of Microsoft. Voracious reader. Avid traveler. Active blogger. · Experience: Gates Foundation · Education: Harvard University · Location: Seattle · 8 connections on LinkedIn. …",
    "url": "https://www.linkedin.com/in/williamhgates",
    "publisher": "linkedin.com",
    "image": {
      "url": "https://media.licdn.com/dms/image/v2/D5603AQF-RYZP55jmXA/profile-displayphoto-shrink_200_200/B56ZRi8g.aGsAY-/0/1736826818802?e=2147483647&v=beta&t=bKWfN6UwwtiCqFWsG7rBELbd48qJOAMLdxhBzzkJV0k",
      "type": "jpg",
      "width": 200,
      "height": 200
    },
    "headline": "Chair, Gates Foundation and Founder, Breakthrough Energy",
    "location": "Seattle, Washington, United States",
    "followers": 40891197
  }
}`,
        note: 'A real response for the example profile, trimmed to the fields this page uses. The description is shortened here. followers is a number, the exact count behind the “41M followers” LinkedIn shows on the page.'
      },
      {
        label: '5 · The Markdown, trimmed',
        language: 'markdown',
        code: `…

## Chair, Gates Foundation and Founder, Breakthrough Energy

### Seattle, Washington, United States 41M followers 8 connections

…

## About

Chair of the Gates Foundation. Founder of Breakthrough Energy. Co-founder of Microsoft. Voracious reader. Avid traveler. Active blogger.

## Articles by Bill

- [An open letter to Congress](https://www.linkedin.com/pulse/open-letter-congress-bill-gates-zyote)
  Dec 4, 2026

…

## Activity

…

  [Bill Gates shared this](https://www.linkedin.com/posts/williamhgates_an-open-letter-to-congress-activity-7534539015228895233-jUNZ)
  Addressing AI should be the highest priority of Congress. Today, I shared a letter outlining seven steps that members can take to harness AI for the benefit and safety of all Americans.

…

## Experience

- ### Co-chair

  #### Gates Foundation

  2000 - Present 26 years

…

## Education

- ### Harvard University

  #### -

  1973 - 1975

…`,
        note: 'The same profile through the markdown call, cut from about 700 lines to its section headings with one item under each. A line that holds only “…” marks removed lines. The full string lists 10 articles and every Experience and Education entry the public profile shows. It also carries LinkedIn’s “Other similar profiles” list, which you will usually want to drop.'
      }
    ],
    params: [
      {
        name: 'data',
        href: '/docs/api/parameters/data',
        note: 'Your own fields next to the normalized ones. Here, one selector rule for the headline and two evaluate rules for the location and the follower count.'
      },
      {
        name: 'proxy',
        href: '/docs/api/parameters/proxy',
        note: 'Automatic with any API key, no value needed. It resolves only when LinkedIn blocks the direct request.'
      },
      {
        name: 'filter',
        href: '/docs/api/parameters/filter',
        note: 'Keep only the fields you read, for example author, headline and location, to get a smaller response.'
      },
      {
        name: 'ttl',
        href: '/docs/api/parameters/ttl',
        note: `Responses are cached for 24 hours by default. Set it from ${CACHE_TTL_RANGE} to match how often you read the same profile.`
      }
    ],
    outro:
      'A profile that does not exist does not raise an error. The request succeeds, title becomes “Profile Not Found | LinkedIn”, author and image come back null, and the Markdown says the profile may be private or may not exist. Check author before you store anything.'
  },
  why: {
    title: 'Why not use the LinkedIn profile API',
    intro:
      'When the job is reading one public profile, the public page already has the answer. The official route is built for apps whose users sign in with LinkedIn.',
    cards: [
      {
        kicker: 'No partner approval',
        title: 'One API key instead of an approved app.',
        body: 'LinkedIn’s documentation says its Profile API is restricted to developers it has approved. Reading another member’s profile needs a person ID that only limited-access APIs return, and more fields need permissions granted to select partners. The self-serve permissions cover the name, headline and photo of the member who signs in. Here the only credential is your Microlink API key.',
        note: 'The request also never touches a LinkedIn account. For the other page types, see the [LinkedIn scraper for company pages and posts](/use-cases/social-media/linkedin-scraper).'
      },
      {
        kicker: 'Starts from the link',
        title: 'The profile URL is the whole input.',
        body: 'There is no person ID to resolve first. The link someone pasted is the input, and the response carries the canonical URL to deduplicate on. Each field you add is one more rule in the same request, so a LinkedIn profile to JSON mapping is a few lines.',
        note: 'Rules work the same way on any site, as in [custom metadata fields](/use-cases/website-metadata/custom-fields). The same idea reads follower counts from an [Instagram profile](/use-cases/social-media/instagram-profile-scraper).'
      },
      {
        kicker: 'Fields and full text',
        title: 'JSON for the table, Markdown for the model.',
        body: 'The name, headline, location and follower count come back as fields you can store as they are. The experience, education, articles and recent activity come back as Markdown with headings, ready to pass to a model or split by section. Repeated requests for the same profile are served from cache without counting against your quota.',
        note: 'When not to: people search, emails or phone numbers, connection lists, private profiles, the full post history, or a screenshot of the profile, which shows LinkedIn’s sign-up wall. This call reads one public profile. LinkedIn is one of the [sites that block bots](/use-cases/website-metadata/blocked-sites), so always send an API key.'
      }
    ]
  },
  faq: [
    {
      question: 'Is there a LinkedIn profile data API that needs no approval?',
      answer:
        'For public profiles, yes. Send the profile URL to Microlink and the name, headline, location, follower count and avatar come back as JSON, with the experience, education and activity as Markdown. There is no LinkedIn developer app, no OAuth flow and no partner program. The only credential is your Microlink API key.'
    },
    {
      question: 'How do I turn a LinkedIn profile to JSON?',
      answer:
        'Call the metadata method with the profile URL and the three data rules shown above. The response holds author, headline, location, followers and image as separate fields. Experience and education are not split into fields: they arrive in the Markdown as lists with the title, the organization and the years, so parse those sections or pass them to a model.'
    },
    {
      question: 'Do I need an API key to scrape LinkedIn profiles?',
      answer:
        'Use one. LinkedIn sends automated traffic to its sign-in wall, and the proxy that gets past it resolves only on requests that carry an API key. The free key includes it, so you can test the whole flow before you pick a paid plan.'
    },
    {
      question: 'Does it return emails, phone numbers or private profiles?',
      answer:
        'No. The request reads only what LinkedIn shows to a visitor who is not signed in. Contact details and connection lists sit behind a login. A profile that is not public is out of reach: LinkedIn serves its “Profile Not Found” page, which says the profile may be private or may not exist, and author comes back null. The public view is also shorter than the signed-in one: Experience entries carry the title, the organization and the dates, without the description.'
    },
    {
      question: 'Is it legal to scrape LinkedIn profiles?',
      answer: [
        'A LinkedIn profile is personal data. The name, the photo, the job history and the location identify a real person, so collecting, storing or enriching them falls under the data protection law that applies to you, such as the GDPR, including its rules on having a lawful basis and informing the person. Being publicly visible does not remove that.',
        'The request reads only what LinkedIn serves to a visitor who is not signed in, and it never logs in to an account. LinkedIn’s User Agreement still applies to visitors as well as members, and it prohibits using software or scripts to scrape or copy profiles and other data from its services. Read it before you build on this. You are responsible for how you use the result, and this is not legal advice.'
      ]
    }
  ],
  cta: {
    headlinePrefix: 'Ready to read',
    headlineAccent: 'LinkedIn profiles as JSON',
    body: 'Name, headline, location, experience and education from the URL of any public profile, with no LinkedIn account. Get your free API key and read your first profile today.',
    href: '/metadata',
    label: 'Read a profile'
  },
  howTo: {
    name: 'How to scrape a public LinkedIn profile from its URL',
    steps: [
      {
        title: 'Request the profile fields with the SDK',
        description:
          'Call the metadata method with the profile URL, your API key and three data rules: a selector for the headline and two evaluate rules that read the location and the follower count from the structured data in the page.'
      },
      {
        title: 'Request the profile as Markdown',
        description:
          'Call the markdown method with the same URL to get the About text, articles, recent activity, experience and education.'
      },
      {
        title: 'Call the same rules as a URL',
        description:
          'Request the pro endpoint with url and the data.headline, data.location and data.followers rules, sending your API key in the x-api-key header.'
      },
      {
        title: 'Read the JSON',
        description:
          'Read author, headline, location, followers and image from the data object, and confirm author is present before using the result.'
      },
      {
        title: 'Read the Markdown',
        description:
          'Split the Markdown string by its headings: About, Articles, Activity, Experience and Education.'
      }
    ]
  }
}
