import { CACHE_TTL_RANGE } from '../../../../helpers/plan-timeouts'

const PROFILE_URL = 'https://www.instagram.com/nasa/'

const OG_TITLE = 'document.querySelector(\'meta[property="og:title"]\').content'

const OG_DESCRIPTION =
  'document.querySelector(\'meta[property="og:description"]\').content'

export const CONTENT = {
  slug: 'social-media/instagram-profile-scraper',
  head: {
    title: 'Instagram profile scraper: followers, posts and avatar',
    description:
      'Send the URL of a public Instagram profile and get JSON back: name, follower, following and post counts, and the avatar. One profile per call, no login.'
  },
  hero: {
    title: 'Scrape Instagram profile data: followers, posts and avatar',
    intro:
      'Send a public profile URL to this Instagram profile scraper and get its name, follower count, following count, post count and avatar back as JSON, in one API call. The scope is one public profile per request, read from its URL. It does not list the posts of the profile, the bio or the followers themselves, so it fits dashboards, lead enrichment and agents that need the headline numbers of an account they already know.',
    cta: { label: 'Start with the Metadata API', href: '/metadata' }
  },
  problem: {
    eyebrow: 'The problem',
    title: 'Instagram profiles hide their numbers behind a login wall',
    paragraphs: [
      'You have a list of Instagram accounts, creators, brands or competitors, and you need their audience size next to each name. Open a profile URL from a server and Instagram answers with a login screen more often than with the profile.',
      'The usual workarounds cost more than three numbers are worth. A headless browser signed in to an account gets that account flagged, and residential proxies have to be bought and rotated. The official Instagram API is built for professional accounts you own or manage: it needs a Meta app and OAuth tokens, and App Review before it serves anything about accounts you do not manage.',
      'Microlink reads the public profile page for you. The [Metadata API](/metadata) returns the title, the description with the three counts and the avatar, and with any API key, the free one included, the [built-in proxy](/features/proxy) resolves on its own when Instagram pushes back. One request, one JSON object, no session to keep alive.'
    ]
  },
  how: {
    title: 'How to scrape an Instagram profile from its URL',
    intro:
      'A profile takes the same call as any other URL, as the [metadata guide](/docs/guides/metadata) describes. Start with the normalized fields, then add four rules when you want the name and the counts as separate values.',
    steps: [
      {
        label: '1 · Profile data with the SDK',
        sdk: `const { title, description, image, url } = await microlink.metadata(
  '${PROFILE_URL}'
)`,
        note: 'On a profile, title carries the name and the handle, description carries the follower, following and post counts in one sentence, and image is the avatar at 150×150. The author field repeats the whole page title, so do not read it as the name.'
      },
      {
        label: '2 · Name and counts as separate fields',
        sdk: `const { name, followers, following, posts } = await microlink.metadata(
  '${PROFILE_URL}',
  {
    data: {
      name: {
        evaluate: () =>
          document
            .querySelector('meta[property="og:title"]')
            .content.match(/^(.+) \\(@/)[1]
      },
      followers: {
        evaluate: () =>
          document
            .querySelector('meta[property="og:description"]')
            .content.match(/([\\d.,KM]+) Followers/)[1]
      },
      following: {
        evaluate: () =>
          document
            .querySelector('meta[property="og:description"]')
            .content.match(/([\\d.,KM]+) Following/)[1]
      },
      posts: {
        evaluate: () =>
          document
            .querySelector('meta[property="og:description"]')
            .content.match(/([\\d.,KM]+) Posts/)[1]
      }
    }
  }
)`,
        note: 'Each [evaluate](/docs/sdk/methods/extract/evaluate) rule runs inside the page, so it carries its own selector, and returns one value. Counts come back the way Instagram prints them: under a thousand as numbers, then as text with a separator such as 5,038, and rounded large counts such as 104M. Normalize them before you do math.'
      },
      {
        label: '3 · The same request in any language',
        request: {
          url: PROFILE_URL,
          params: {
            data: {
              name: {
                evaluate: `${OG_TITLE}.match(/^(.+) \\(@/)[1]`
              },
              followers: {
                evaluate: `${OG_DESCRIPTION}.match(/([\\d.,KM]+) Followers/)[1]`
              },
              following: {
                evaluate: `${OG_DESCRIPTION}.match(/([\\d.,KM]+) Following/)[1]`
              },
              posts: {
                evaluate: `${OG_DESCRIPTION}.match(/([\\d.,KM]+) Posts/)[1]`
              }
            }
          },
          pro: true
        },
        note: 'The request targets the pro endpoint, so the proxy that comes with every API key is available when Instagram blocks the request.'
      },
      {
        label: '4 · What comes back',
        language: 'json',
        code: `{
  "status": "success",
  "data": {
    "title": "NASA (@nasa) • Instagram photos and videos",
    "description": "104M Followers, 95 Following, 5,038 Posts - See Instagram photos and videos from NASA (@nasa)",
    "url": "https://www.instagram.com/nasa/",
    "publisher": "instagram.com",
    "image": {
      "url": "https://scontent.cdninstagram.com/v/…_n.jpg",
      "type": "jpg",
      "width": 150,
      "height": 150
    },
    "name": "NASA",
    "followers": "104M",
    "following": 95,
    "posts": "5,038"
  }
}`,
        note: 'A real response for the example profile, trimmed to the fields this page uses. The avatar URL is shortened here. It is signed by Instagram and expires, so download the file if you need to keep it.'
      }
    ],
    params: [
      {
        name: 'data',
        href: '/docs/api/parameters/data',
        note: 'Your own fields next to the normalized ones. Each rule here uses evaluate to read one value from the page.'
      },
      {
        name: 'proxy',
        href: '/docs/api/parameters/proxy',
        note: 'Automatic with any API key, no value needed. It resolves only when Instagram blocks the direct request.'
      },
      {
        name: 'filter',
        href: '/docs/api/parameters/filter',
        note: 'Keep only the fields you read, for example name and followers, to get a smaller response.'
      },
      {
        name: 'ttl',
        href: '/docs/api/parameters/ttl',
        note: `Responses are cached for 24 hours by default. Lower it when you sample counts more often, from ${CACHE_TTL_RANGE}.`
      }
    ],
    outro:
      'A profile that does not exist does not raise an error. Instagram redirects the request to its login page, so the response succeeds with url ending in /accounts/login/, a “Login • Instagram” title and every count set to null. Check that followers is present before you store the result.'
  },
  why: {
    title: 'Why use an Instagram profile scraper instead of the official API',
    intro:
      'When the job is reading the public numbers of an account, the profile page already shows them to every visitor. The rest is plumbing you do not need to own.',
    cards: [
      {
        kicker: 'No Meta app',
        title: 'One API key instead of an app, tokens and a review.',
        body: 'The official Instagram API asks for a registered Meta app, OAuth tokens that expire and App Review before it serves accounts you do not manage. Here the only credential is your Microlink API key, and the free one is enough to make the first request.',
        note: 'The profile comes back in the same shape as any other URL, so the rules work the way [custom metadata fields](/use-cases/website-metadata/custom-fields) work on any page.'
      },
      {
        kicker: 'Starts from the link',
        title: 'The profile URL is the whole input.',
        body: 'Your list already holds profile links, or handles you can turn into one. Each request takes the URL as it is, and the response carries the canonical URL to deduplicate on.',
        note: 'Pair it with the [Instagram post scraper](/use-cases/social-media/instagram-post-scraper) when you also hold links to single posts, or show a post with the [Instagram embed code tool](/tools/embed-url/instagram).'
      },
      {
        kicker: 'No session to babysit',
        title: 'No logged-in browser, no proxy pool.',
        body: 'There is no account to get flagged and no proxy list to rotate. The request runs without a login, the proxy resolves on its own with any API key, and repeated requests for the same profile are served from cache without counting against your quota.',
        note: 'When not to: exact follower counts, the list of followers, the bio, the posts of a profile or private accounts. This call returns the rounded counts Instagram shows on one public profile. For those jobs, use the official API on accounts you manage. [Metadata from bot-protected pages](/use-cases/website-metadata/blocked-sites) explains how the proxy route is chosen.'
      }
    ]
  },
  faq: [
    {
      question:
        'Can I use an Instagram profile scraper without the official API?',
      answer:
        'Yes. Send the URL of a public profile to Microlink and the name, follower count, following count, post count and avatar come back as JSON. There is no Meta app, no access token and no Instagram login involved. The only credential is your Microlink API key.'
    },
    {
      question: 'Do I need an API key to scrape Instagram profiles?',
      answer:
        'Use one. Instagram blocks automated traffic often, and the proxy that gets past it resolves only on requests that carry an API key. The free key includes it, so you can test the whole flow before you pick a paid plan.'
    },
    {
      question:
        'Does the Instagram profile data include the bio and the list of posts?',
      answer:
        'No. The public profile page carries the name, the three counts and the avatar, and that is what comes back. The bio, the post grid and the follower list are not part of the response. To read a single post, send its own URL to the [Instagram post scraper](/use-cases/social-media/instagram-post-scraper).'
    },
    {
      question: 'What comes back for an Instagram profile that does not exist?',
      answer:
        'A successful response for the Instagram login page. The url field ends in /accounts/login/, the title reads “Login • Instagram” and the counts are null, so there is no error to catch. Check that followers is present before you use the result.'
    },
    {
      question: 'Is it allowed to scrape public Instagram profiles?',
      answer:
        'The request reads only what Instagram shows to a visitor who is not logged in, and it never signs in to an account. You are still responsible for how you use the result: follow Instagram’s terms, respect the rights of the account owner over the avatar, and handle personal data under the law that applies to you.'
    }
  ],
  cta: {
    headlinePrefix: 'Ready to read',
    headlineAccent: 'Instagram profiles as JSON',
    body: 'Name, follower, following and post counts and avatar from the URL of any public profile. Get your free API key and scrape your first profile today.',
    href: '/metadata',
    label: 'Scrape a profile'
  },
  howTo: {
    name: 'How to scrape an Instagram profile from its URL',
    steps: [
      {
        title: 'Request the profile data with the SDK',
        description:
          'Call the metadata method with the Instagram profile URL and your API key. It resolves to the title, the description with the counts, the avatar image and the canonical URL.'
      },
      {
        title: 'Add the name and the counts',
        description:
          'Pass four data rules named name, followers, following and posts, each with an evaluate function that reads one value from the og:title or og:description meta tag of the page.'
      },
      {
        title: 'Call the same request as a URL',
        description:
          'Request the pro endpoint with url and the data.name, data.followers, data.following and data.posts evaluate parameters, sending your API key in the x-api-key header.'
      },
      {
        title: 'Check the response',
        description:
          'Read name, followers, following, posts and image from the data object, and confirm followers is present before using the result.'
      }
    ]
  }
}
