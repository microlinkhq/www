import { CACHE_TTL_RANGE } from '../../../../helpers/plan-timeouts'

const POST_URL = 'https://x.com/NASA/status/2113776971603689874'

export const CONTENT = {
  slug: 'social-media/scrape-tweets',
  head: {
    title: 'Scrape tweets: text, author, date and video from a URL',
    description:
      'Send the URL of a public X post and get JSON back: text, author, date, image and the MP4 video. No developer app, no tokens, one post per request.'
  },
  hero: {
    title: 'Scrape tweets from a URL: text, author, date and media',
    intro:
      'Scrape tweets with one API call: send the URL of a public X post and get its text, author, date, image and MP4 video back as JSON. The scope is one post per request, starting from its URL. It does not search, read a timeline, list replies or return like, repost and view counts, so it fits link previews, archives, content pipelines and agents that already hold the link.',
    cta: { label: 'Start with the Metadata API', href: '/metadata' }
  },
  problem: {
    eyebrow: 'The problem',
    title: 'Reading one tweet should not need a developer account',
    paragraphs: [
      'You have the link to a post on X and you need what is on it: who wrote it, when, the text and the video. Fetch that link from a server and the HTML holds almost nothing. The post is rendered by JavaScript after the page loads, behind a login prompt.',
      'The usual workarounds cost more than one post is worth. A headless browser has to wait for the app to render, and X pushes automated traffic to the login screen. The official X API asks you to sign up in its developer console, create an app for credentials and buy credits before the first read, and it looks posts up by numeric ID, not by the link your user pasted.',
      'Microlink renders the public post for you. The [Metadata API](/metadata) returns its normalized fields, the [video parameter](/docs/api/parameters/video) adds the MP4 file, and with any API key, the free one included, the [built-in proxy](/features/proxy) resolves on its own when X pushes back.'
    ]
  },
  how: {
    title: 'How to scrape tweets from their URL',
    intro:
      'A post with text, an image or a video takes the same call, the one the [metadata guide](/docs/guides/metadata) describes for any URL. Start with the normalized fields, then ask for the text and the video on their own when that is all you need.',
    steps: [
      {
        label: '1 · Post data with the SDK',
        sdk: `const { author, date, description, image, video, url } =
  await microlink.metadata('${POST_URL}', { video: true })`,
        note: 'The call resolves to the normalized fields. On X, description carries the text of the post with its links expanded, image is the preview image and video is the MP4 file, or null when the post has no video.'
      },
      {
        label: '2 · Only the text, or only the video',
        sdk: `const [text, video] = await Promise.all([
  microlink.markdown('${POST_URL}'),
  microlink.video('${POST_URL}')
])`,
        note: '[markdown](/docs/sdk/methods/markdown) returns the text of the post as X shows it, with its line breaks and short links. [video](/docs/sdk/methods/video) returns the MP4 asset with its duration, width, height and size, or null for a post without video.'
      },
      {
        label: '3 · The same request in any language',
        request: {
          url: POST_URL,
          params: { video: true },
          pro: true
        },
        note: 'The request targets the pro endpoint, so the proxy that comes with every API key is available when X blocks the request.'
      },
      {
        label: '4 · What comes back',
        language: 'json',
        code: `{
  "status": "success",
  "data": {
    "title": "NASA (@NASA) on X",
    "author": "NASA",
    "date": "2026-10-23T23:37:56.000Z",
    "description": "We are not slowing down. 🚀 Our Artemis III mission will send four astronauts to low Earth orbit next year …",
    "url": "https://x.com/NASA/status/2113776971603689874",
    "publisher": "X",
    "image": {
      "url": "https://pbs.twimg.com/media/HVWk812WIAAg_hz.jpg",
      "type": "jpg",
      "width": 1200,
      "height": 675
    },
    "video": {
      "url": "https://video.twimg.com/amplify_video/2113776813121941504/vid/avc1/1920x1080/oa29OYgVBG7qAyEB.mp4?tag=16",
      "type": "mp4",
      "duration": 60,
      "width": 1920,
      "height": 1080,
      "size_pretty": "21.2 MB"
    }
  }
}`,
        note: 'A real response for the example post, trimmed to the fields this page uses. The text is shortened here. The video URL points to the MP4 on X’s own servers, so download the file if you need to keep it.'
      }
    ],
    params: [
      {
        name: 'video',
        href: '/docs/api/parameters/video',
        note: 'Adds the MP4 file of the post with its duration, size and dimensions. Off by default.'
      },
      {
        name: 'proxy',
        href: '/docs/api/parameters/proxy',
        note: 'Automatic with any API key, no value needed. It resolves only when X blocks the direct request.'
      },
      {
        name: 'filter',
        href: '/docs/api/parameters/filter',
        note: 'Keep only the fields you read, for example author, date and description, to get a smaller response.'
      },
      {
        name: 'ttl',
        href: '/docs/api/parameters/ttl',
        note: `Responses are cached for 24 hours by default. Set it from ${CACHE_TTL_RANGE} to match how often you read the same post.`
      }
    ],
    outro:
      'A deleted or mistyped post does not raise an error. The request succeeds, title falls back to the handle and author, date and description come back null, so check author and date before you render or store anything.'
  },
  why: {
    title: 'Why scrape tweets from the URL instead of the X API',
    intro:
      'When the job is reading one public post, the public page already has the answer. The rest is account setup and billing you do not need to own.',
    cards: [
      {
        kicker: 'No developer app',
        title: 'One API key instead of an app and prepaid credits.',
        body: 'The official X API asks you to sign up in its developer console, accept its developer agreement, create an app to get credentials and buy credits up front, and every post it returns is charged. Here the only credential is your Microlink API key, and the free one is enough to make the first request.',
        note: 'The post comes back in the same shape as any other URL, so it drops into the pipeline you already use to turn a [website into JSON](/use-cases/scraping/website-to-json).'
      },
      {
        kicker: 'Starts from the link',
        title: 'The URL your user pasted is the whole input.',
        body: 'Official post lookup takes a numeric ID, so you parse it out of the link first. Here the link is the input: an x.com URL and the older twitter.com form resolve to the same post, and the response carries the canonical URL to deduplicate on.',
        note: 'To show the post instead of reading it, the [tweet embed tool](/tools/embed-url/twitter-or-x) returns the official embed code, and the [tweet screenshot tool](/tools/tweet-screenshot) a PNG of it. The same call reads [Instagram posts](/use-cases/social-media/instagram-post-scraper) too.'
      },
      {
        kicker: 'Video included',
        title: 'The MP4 file, not just a thumbnail.',
        body: 'With video turned on, a post with a video returns a direct MP4 link with its duration, width, height and size, ready for a player or a download. Repeated requests for the same post are served from cache without counting against your quota.',
        note: 'When not to: search, timelines, replies, follower lists or engagement metrics. This call returns one public post from its URL. For those jobs, use the official X API. To save a video by hand, the [video downloader](/tools/video-downloader) takes the same link.'
      }
    ]
  },
  faq: [
    {
      question: 'Can I scrape tweets without the X API?',
      answer:
        'Yes. Send the URL of a public post to Microlink and the text, author, date, image and video come back as JSON. There is no developer app, no X token and no login involved. The only credential is your Microlink API key.'
    },
    {
      question: 'Do I need an API key to scrape X posts?',
      answer:
        'Use one. X sends automated traffic to its login screen often, and the proxy that gets past it resolves only on requests that carry an API key. The free key includes it, so you can test the whole flow before you pick a paid plan.'
    },
    {
      question: 'Can a tweet scraper get likes, replies or a whole timeline?',
      answer:
        'Not this one. Each request returns one post from its URL: the text, the author, the date, the image and the video. Like, repost and view counts, the replies under the post and the timeline of an account are out of scope. Only posts X shows to a visitor who is not logged in can be read.'
    },
    {
      question: 'What does the API return for a deleted tweet?',
      answer:
        'A successful response with the post fields empty: title falls back to the handle, as in “@NASA on X”, and author, date, description, image and video are null. There is no error to catch, so check that author and date are present before you use the result.'
    },
    {
      question: 'Is it legal to scrape tweets?',
      answer:
        'The request reads only what X shows to a visitor who is not logged in, and it never signs in to an account. You are still responsible for how you use the result: follow X’s terms, respect the rights of the author over the text and the media, and handle personal data under the law that applies to you.'
    }
  ],
  cta: {
    headlinePrefix: 'Ready to read',
    headlineAccent: 'X posts as JSON',
    body: 'Text, author, date, image and MP4 video from the URL of any public post. Get your free API key and scrape your first post today.',
    href: '/metadata',
    label: 'Scrape a post'
  },
  howTo: {
    name: 'How to scrape a tweet from its URL',
    steps: [
      {
        title: 'Request the post data with the SDK',
        description:
          'Call the metadata method with the X post URL, video set to true and your API key. It resolves to the author, date, description, image, video and canonical URL.'
      },
      {
        title: 'Get only the text or only the video',
        description:
          'Call the markdown method for the text of the post and the video method for the MP4 asset, in parallel.'
      },
      {
        title: 'Call the same request as a URL',
        description:
          'Request the pro endpoint with url and video set to true, sending your API key in the x-api-key header.'
      },
      {
        title: 'Check the response',
        description:
          'Read author, date, description, image and video from the data object, and confirm author and date are present before using the result.'
      }
    ]
  }
}
