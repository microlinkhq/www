import { CACHE_TTL_RANGE } from '../../../../helpers/plan-timeouts'

const POST_URL = 'https://www.instagram.com/p/DKxwlfeyIbc/'

const OG_DESCRIPTION =
  'document.querySelector(\'meta[property="og:description"]\').content'

export const CONTENT = {
  slug: 'social-media/instagram-post-scraper',
  head: {
    title: 'Instagram scraper: get post and Reel data from a URL',
    description:
      'Send the URL of a public Instagram post or Reel and get JSON back: author, date, caption, like and comment counts and image. No login, no Meta app.'
  },
  hero: {
    title: 'Scrape Instagram posts and Reels from a URL',
    intro:
      'Point this Instagram scraper at a public post or Reel and get its author, date, caption, like count, comment count and image back as JSON, in one API call. The scope is one post per request, starting from its URL. It does not search, list a profile grid or read comment threads, so it fits link previews, content pipelines and agents that already hold the link.',
    cta: { label: 'Start with the Metadata API', href: '/metadata' }
  },
  problem: {
    eyebrow: 'The problem',
    title: 'Every Instagram scraper ends at the login wall',
    paragraphs: [
      'You have the link to a public post and you need what is on it: who published it, when, the caption and how it performed. Open that link from a server and Instagram answers with a login screen or a "See this post in the app" modal instead of the post.',
      'The usual workarounds cost more than the data is worth. A headless browser with a logged-in session gets the account flagged, and a pool of residential proxies has to be bought and rotated. The official Instagram API is built for professional accounts you own or manage: it needs a Meta app and OAuth tokens, App Review for any other account, and it looks accounts up by username, not by the URL of a post.',
      'Microlink reads the public page for you. The [Metadata API](/metadata) returns the normalized fields of the post, and with any API key, the free one included, the [built-in proxy](/features/proxy) resolves on its own when Instagram pushes back. One request, one JSON object, no session to keep alive.'
    ]
  },
  how: {
    title: 'How to scrape an Instagram post from its URL',
    intro:
      'A post and a Reel take the same call, as the [metadata guide](/docs/guides/metadata) describes for any URL. Start with the normalized fields, then add two rules when you want the counts as separate values.',
    steps: [
      {
        label: '1 · Post data with the SDK',
        sdk: `const { author, date, description, image, url } = await microlink.metadata(
  '${POST_URL}'
)`,
        note: 'The call resolves to the normalized fields. On Instagram, description carries the like count, the comment count and the full caption, and image is the photo of the post or the cover of the Reel.'
      },
      {
        label: '2 · Likes and comments as separate fields',
        sdk: `const { author, date, likes, comments } = await microlink.metadata(
  '${POST_URL}',
  {
    data: {
      likes: {
        evaluate: () =>
          document
            .querySelector('meta[property="og:description"]')
            .content.match(/([\\d.,KM]+) likes/)[1]
      },
      comments: {
        evaluate: () =>
          document
            .querySelector('meta[property="og:description"]')
            .content.match(/([\\d.,KM]+) comments/)[1]
      }
    }
  }
)`,
        note: 'Each [evaluate](/docs/sdk/methods/extract/evaluate) rule runs in the page and returns one value, so likes and comments arrive next to the normalized fields. Counts under a thousand come back as numbers. Larger ones keep Instagram’s own formatting, such as 3,139, and arrive as text, so normalize them before you do math.'
      },
      {
        label: '3 · The same request in any language',
        request: {
          url: POST_URL,
          params: {
            data: {
              likes: {
                evaluate: `${OG_DESCRIPTION}.match(/([\\d.,KM]+) likes/)[1]`
              },
              comments: {
                evaluate: `${OG_DESCRIPTION}.match(/([\\d.,KM]+) comments/)[1]`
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
    "title": "NASA Science (@nasascience_) • Instagram photo",
    "author": "NASA Science",
    "date": "2025-06-11T00:00:00.000Z",
    "description": "560 likes, 8 comments - nasascience_ on June 11, 2025: “Heads up! We’re consolidating our IG presence. Our science touches every corner of @NASA. …”.",
    "url": "https://www.instagram.com/nasascience_/p/DKxwlfeyIbc/",
    "publisher": "Instagram",
    "image": {
      "url": "https://scontent.cdninstagram.com/v/…_n.jpg",
      "type": "jpg",
      "width": 640,
      "height": 640
    },
    "likes": 560,
    "comments": 8
  }
}`,
        note: 'A real response for the example post, trimmed to the fields this page uses. The caption and the image URL are shortened here. The image URL is signed by Instagram and expires, so download the file if you need to keep it.'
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
        note: 'Keep only the fields you read, for example author, date and likes, to get a smaller response.'
      },
      {
        name: 'ttl',
        href: '/docs/api/parameters/ttl',
        note: `Responses are cached for 24 hours by default. Lower it when you track counts through the day, from ${CACHE_TTL_RANGE}.`
      }
    ],
    outro:
      'A deleted or private post does not raise an error. The request succeeds and the post fields come back empty, so check author and date before you render or store anything. The same check works for a mistyped URL.'
  },
  why: {
    title: 'Why scrape Instagram from the URL instead of the official API',
    intro:
      'When the job is reading one public post, the public page already has the answer. The rest is plumbing you do not need to own.',
    cards: [
      {
        kicker: 'No Meta app',
        title: 'One API key instead of an app, tokens and a review.',
        body: 'The official Instagram API asks for a registered Meta app, OAuth tokens that expire and App Review before it serves accounts you do not manage. Here the only credential is your Microlink API key, and the free one is enough to make the first request.',
        note: 'The post comes back in the same shape as any other URL, so it drops into the pipeline you already use to turn a [website into JSON](/use-cases/scraping/website-to-json).'
      },
      {
        kicker: 'Starts from the link',
        title: 'The URL your user pasted is the whole input.',
        body: 'Official lookups start from a username and an account ID. Your users paste links. A post URL, a Reel URL and the long form with the username all resolve to the same post, and the response carries the canonical URL to deduplicate on.',
        note: 'When you need a value the normalized fields do not carry, add it as a rule, the way [custom metadata fields](/use-cases/website-metadata/custom-fields) work on any page. To show the post instead of reading it, the [Instagram embed code tool](/tools/embed-url/instagram) returns the official embed.'
      },
      {
        kicker: 'No session to babysit',
        title: 'No logged-in browser, no proxy pool.',
        body: 'There is no account to get flagged and no proxy list to rotate. The request runs without a login, the proxy resolves on its own with any API key, and repeated requests for the same post are served from cache without counting against your quota.',
        note: 'When not to: search, hashtags, a profile grid, comment threads, the video file of a Reel or the other images of a carousel. This call returns one public post and the first image. For those jobs, use a tool built on the official API. [Metadata from bot-protected pages](/use-cases/website-metadata/blocked-sites) explains how the proxy route is chosen.'
      }
    ]
  },
  faq: [
    {
      question: 'Can I use an Instagram scraper without the official API?',
      answer:
        'Yes. Send the URL of a public post or Reel to Microlink and the author, date, caption, counts and image come back as JSON. There is no Meta app, no access token and no Instagram login involved. The only credential is your Microlink API key.'
    },
    {
      question: 'Do I need an API key to scrape Instagram posts?',
      answer:
        'Use one. Instagram blocks automated traffic often, and the proxy that gets past it resolves only on requests that carry an API key. The free key includes it, so you can test the whole flow before you pick a paid plan.'
    },
    {
      question:
        'Does the Instagram post scraper work with Reels and carousels?',
      answer:
        'Reels work with the same call: you get the author, date, caption, counts and the cover image, but not the video file. A carousel returns its first image only. Posts from private accounts and posts that need a login return empty fields.'
    },
    {
      question: 'What does the request return for a deleted Instagram post?',
      answer:
        'A successful response with the post fields empty. Instagram serves a generic page for a deleted, private or mistyped post, so there is no error to catch. Check that author and date are present before you use the result.'
    },
    {
      question: 'Is it allowed to scrape public Instagram posts?',
      answer:
        'The request reads only what Instagram shows to a visitor who is not logged in, and it never signs in to an account. You are still responsible for how you use the result: follow Instagram’s terms, respect the rights of the author over the caption and the image, and handle personal data under the law that applies to you.'
    }
  ],
  cta: {
    headlinePrefix: 'Ready to read',
    headlineAccent: 'Instagram posts as JSON',
    body: 'Author, date, caption, counts and image from the URL of any public post or Reel. Get your free API key and scrape your first post today.',
    href: '/metadata',
    label: 'Scrape a post'
  },
  howTo: {
    name: 'How to scrape an Instagram post or Reel from its URL',
    steps: [
      {
        title: 'Request the post data with the SDK',
        description:
          'Call the metadata method with the Instagram post or Reel URL and your API key. It resolves to the author, date, description, image and canonical URL.'
      },
      {
        title: 'Add the like and comment counts',
        description:
          'Pass two data rules named likes and comments, each with an evaluate function that reads the count from the og:description meta tag of the page.'
      },
      {
        title: 'Call the same request as a URL',
        description:
          'Request the pro endpoint with url and the data.likes.evaluate and data.comments.evaluate parameters, sending your API key in the x-api-key header.'
      },
      {
        title: 'Check the response',
        description:
          'Read author, date, description, image, likes and comments from the data object, and confirm author and date are present before using the result.'
      }
    ]
  }
}
