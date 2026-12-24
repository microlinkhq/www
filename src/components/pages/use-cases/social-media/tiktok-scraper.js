import { CACHE_TTL_RANGE } from '../../../../helpers/plan-timeouts'

const VIDEO_URL = 'https://www.tiktok.com/@scout2015/video/6718335390845095173'

export const CONTENT = {
  slug: 'social-media/tiktok-scraper',
  head: {
    title: 'TikTok scraper: get video data and captions from a URL',
    description:
      'Send the URL of a public TikTok video and get JSON back: author, date, caption, cover image and embed player. No Research API application.'
  },
  hero: {
    title: 'Scrape TikTok video data from a URL',
    intro:
      'Point this TikTok scraper at a public video and get its author, date, caption, cover image and embed player back as JSON, in one API call. The scope is one video per request, starting from its URL. It does not return the video file, reliable like, view or comment counts, profile data or search results, so it fits link previews, content catalogs and agents that already hold the link.',
    cta: { label: 'Start with the Metadata API', href: '/metadata' }
  },
  problem: {
    eyebrow: 'The problem',
    title: 'TikTok renders its videos for the app, not for your server',
    paragraphs: [
      'You have the link to a TikTok video and you need what is on it: who posted it, when, the caption and a cover image to show next to it. Fetch that link from a server and TikTok answers with a page built for its own player, and automated traffic is pushed to a login screen.',
      'The usual workarounds cost more than one video is worth. A headless browser has to keep up with TikTok’s bot checks. The official TikTok Research API is open to academic and not-for-profit researchers in a list of regions, after an application and a review, and it queries videos by keyword, hashtag, username or video ID inside a date range, not by the link your user pasted.',
      'Microlink reads the public video page for you. The [Metadata API](/metadata) returns its normalized fields, the [iframe parameter](/docs/api/parameters/iframe) adds the official embed player, and with any API key, the free one included, the [built-in proxy](/features/proxy) resolves on its own when TikTok pushes back.'
    ]
  },
  how: {
    title: 'How to scrape a TikTok video from its URL',
    intro:
      'A TikTok video takes the same call as any other URL, the one the [metadata guide](/docs/guides/metadata) describes. Start with the normalized fields, then ask for the embed player when you want to show the video instead of only describing it.',
    steps: [
      {
        label: '1 · Video data with the SDK',
        sdk: `const { author, date, description, image, url } = await microlink.metadata(
  '${VIDEO_URL}'
)`,
        note: 'The call resolves to the normalized fields. On TikTok, author is the display name of the account, description is the caption with its hashtags and image is the cover of the video, a 540×960 JPEG.'
      },
      {
        label: '2 · The embed player',
        sdk: `const { html } = await microlink.embed('${VIDEO_URL}')`,
        note: '[embed](/docs/sdk/methods/embed) returns the official TikTok player as an iframe, ready to drop into a page. The video plays inside TikTok’s player, the API does not hand you the file.'
      },
      {
        label: '3 · The same request in any language',
        request: {
          url: VIDEO_URL,
          params: { iframe: true },
          pro: true
        },
        note: 'The request returns the video data and the player in one response. It targets the pro endpoint, so the proxy that comes with every API key is available when TikTok blocks the request.'
      },
      {
        label: '4 · What comes back',
        language: 'json',
        code: `{
  "status": "success",
  "data": {
    "title": "Scout, Suki & Stella (@scout2015) on TikTok",
    "author": "Scout, Suki & Stella",
    "date": "2019-07-27T13:32:33.000Z",
    "description": "Scramble up ur name & I’ll try to guess it😍❤️ #foryoupage #petsoftiktok #aesthetic",
    "url": "https://www.tiktok.com/@scout2015/video/6718335390845095173",
    "publisher": "TikTok",
    "image": {
      "url": "https://p16-common-sign.tiktokcdn-us.com/tos-maliva-p-0068/8ac0190d8ad54535bf823ed5f3202b6b~tplv-tiktokx-origin.image?…",
      "type": "jpg",
      "width": 540,
      "height": 960
    },
    "iframe": {
      "html": "<iframe height=\\"578\\" width=\\"325\\" src=\\"https://www.tiktok.com/player/v1/6718335390845095173?…\\" …></iframe>",
      "scripts": []
    }
  }
}`,
        note: 'A real response for the example video, trimmed to the fields this page uses. The cover URL and the player markup are shortened here. The cover URL is signed by TikTok and expires, so download the file if you need to keep it.'
      }
    ],
    params: [
      {
        name: 'iframe',
        href: '/docs/api/parameters/iframe',
        note: 'Adds the official TikTok embed player as HTML next to the video data.'
      },
      {
        name: 'proxy',
        href: '/docs/api/parameters/proxy',
        note: 'Automatic with any API key, no value needed. It resolves only when TikTok blocks the direct request.'
      },
      {
        name: 'filter',
        href: '/docs/api/parameters/filter',
        note: 'Keep only the fields you read, for example author, date and description, to get a smaller response.'
      },
      {
        name: 'ttl',
        href: '/docs/api/parameters/ttl',
        note: `Responses are cached for 24 hours by default. Set it from ${CACHE_TTL_RANGE} to match how often you read the same video.`
      }
    ],
    outro:
      'A deleted or mistyped video does not raise an error. The request succeeds, title falls back to a generic TikTok page title and author comes back null. Do not rely on date for this check: TikTok video IDs encode a timestamp, so a missing video can still return a date. Check author before you render or store anything.'
  },
  why: {
    title: 'Why scrape TikTok from the URL instead of the Research API',
    intro:
      'When the job is reading one public video, the public page already has the answer. The rest is an application process you may not qualify for.',
    cards: [
      {
        kicker: 'No application',
        title: 'One API key instead of a research application.',
        body: 'The TikTok Research API serves academic and not-for-profit researchers working on a non-commercial basis. Access takes an application and a review, then a client key and secret, and its access tokens expire every two hours. Here the only credential is your Microlink API key, and the free one is enough to make the first request.',
        note: 'The video comes back in the same shape as any other URL, so it drops into the pipeline you already use to turn a [website into JSON](/use-cases/scraping/website-to-json).'
      },
      {
        kicker: 'Starts from the link',
        title: 'The URL your user pasted is the whole input.',
        body: 'Research API queries combine conditions such as keyword, hashtag, username or video ID with a date range. Your users paste links. Here the link is the input, and the response carries the canonical URL to deduplicate on.',
        note: 'To show the video without writing code, the [TikTok embed code tool](/tools/embed-url/tiktok) returns the same player. The same call reads [Instagram posts](/use-cases/social-media/instagram-post-scraper) and [X posts](/use-cases/social-media/scrape-tweets) too.'
      },
      {
        kicker: 'No session to babysit',
        title: 'No logged-in browser, no proxy pool.',
        body: 'There is no TikTok account to get flagged and no proxy list to rotate. The request runs without a login, the proxy resolves on its own with any API key, and repeated requests for the same video are served from cache without counting against your quota.',
        note: 'When not to: search, hashtag feeds, profiles, follower counts, the video file, transcripts or reliable like, view and comment counts. This call returns one public video from its URL. If you qualify for the Research API and need those, use it. [Metadata from bot-protected pages](/use-cases/website-metadata/blocked-sites) explains how the proxy route is chosen.'
      }
    ]
  },
  faq: [
    {
      question: 'Can I use a TikTok scraper without the Research API?',
      answer:
        'Yes. Send the URL of a public TikTok video to Microlink and the author, date, caption, cover image and embed player come back as JSON. There is no research application, no client secret and no TikTok login involved. The only credential is your Microlink API key.'
    },
    {
      question: 'Do I need an API key to scrape TikTok videos?',
      answer:
        'Use one. TikTok pushes automated traffic to its login screen, and the proxy that gets past it resolves only on requests that carry an API key. The free key includes it, so you can test the whole flow before you pick a paid plan.'
    },
    {
      question:
        'Can the TikTok scraper extract captions, view counts or the video file?',
      answer:
        'The caption, yes: it arrives in description with its hashtags, so the call doubles as a TikTok caption extractor. View, like and comment counts are not returned reliably, the video file comes back null and there is no transcript. Profile URLs do not return a bio, follower counts or a list of videos.'
    },
    {
      question: 'What does the request return for a deleted TikTok video?',
      answer:
        'A successful response with author null and a generic title, such as “TikTok - Make Your Day” or “Log in | TikTok”. The date can still be filled, because it is read from the video ID, so check author, not date, before you use the result.'
    },
    {
      question: 'Is it legal to scrape public TikTok videos?',
      answer:
        'The request reads only what TikTok shows to a visitor who is not logged in, and it never signs in to an account. You are still responsible for how you use the result: follow TikTok’s terms, respect the rights of the creator over the caption, the cover and the video, and handle personal data under the law that applies to you.'
    }
  ],
  cta: {
    headlinePrefix: 'Ready to read',
    headlineAccent: 'TikTok videos as JSON',
    body: 'Author, date, caption, cover image and embed player from the URL of any public TikTok video. Get your free API key and scrape your first video today.',
    href: '/metadata',
    label: 'Scrape a video'
  },
  howTo: {
    name: 'How to scrape a TikTok video from its URL',
    steps: [
      {
        title: 'Request the video data with the SDK',
        description:
          'Call the metadata method with the TikTok video URL and your API key. It resolves to the author, date, description with the caption, cover image and canonical URL.'
      },
      {
        title: 'Get the embed player',
        description:
          'Call the embed method with the same URL to receive the official TikTok player as iframe HTML.'
      },
      {
        title: 'Call the same request as a URL',
        description:
          'Request the pro endpoint with url and iframe set to true, sending your API key in the x-api-key header.'
      },
      {
        title: 'Check the response',
        description:
          'Read author, date, description, image and iframe from the data object, and confirm author is present before using the result.'
      }
    ]
  }
}
