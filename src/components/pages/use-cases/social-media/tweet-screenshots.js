const POST_URL = 'https://x.com/NASA/status/2113776971603689874'

const EMBED_URL =
  'https://platform.twitter.com/embed/Tweet.html?id=2113776971603689874'

const VIEWPORT = { width: 550, height: 800, deviceScaleFactor: 2 }

export const CONTENT = {
  slug: 'social-media/tweet-screenshots',
  head: {
    title: 'Take a tweet screenshot via API, in light or dark',
    description:
      'Turn the URL of a public X post into a clean PNG of the real post, in light or dark mode. One API call, no login modal, no X account.'
  },
  hero: {
    title: 'Screenshot tweets automatically from your code',
    intro:
      'This tweet screenshot API is one call: point it at the embed page of a public X post and you get back a hosted PNG of the real post, cropped to the card, in light or dark mode. The scope is one public post per request. A video post comes back as its still frame, and long posts are cut where X adds its “Show more” link.',
    cta: { label: 'Start with the Screenshot API', href: '/screenshot' }
  },
  problem: {
    eyebrow: 'The problem',
    title: 'A capture of the post page shows the app prompt',
    paragraphs: [
      'You need a post as an image: for a newsletter, a moderation archive, a slide or a wall of customer mentions. Capture the x.com page from a server and the image often shows X’s “See this post in the app” modal on top of the post, or a replies banner over the counts.',
      'The usual workarounds do not scale. Screenshotting by hand takes a person per post, and screenshot generators redraw the post in their own template, so the result is a recreation, not the post. A headless browser signed in to an account works until X flags the account.',
      'Every public post also has an embed page, the one X serves to websites that show the post, and it renders without a login. The [Screenshot API](/screenshot) opens that page and, with [element capture](/docs/api/parameters/screenshot/element), returns only the post card as an image.'
    ],
    figure: {
      request: {
        url: `${EMBED_URL}&theme=dark`,
        params: {
          screenshot: { element: 'article' },
          meta: false,
          embed: 'screenshot.url',
          viewport: VIEWPORT
        }
      },
      alt: 'The embed card of a NASA post on X in dark mode: the text, a launch video frame, the date and the like count',
      width: 1096,
      height: 1340,
      maxWidth: '400px',
      caption:
        'Generated live by the API call below: the embed page of the post in dark mode, cropped to the post card at 2× pixel density.'
    }
  },
  how: {
    title: 'How to take a tweet screenshot with an API',
    intro:
      'Build the embed URL from the numeric ID at the end of the post link, then crop to the card, the way the [screenshot guide](/docs/guides/screenshot) describes for any page.',
    steps: [
      {
        label: '1 · Screenshot the post with the SDK',
        sdk: `const { url } = await microlink.screenshot(
  '${EMBED_URL}',
  { element: 'article' }
)`,
        note: 'The call resolves to the hosted PNG. element crops the capture to the post card, so the image holds the post and nothing around it.'
      },
      {
        label: '2 · Any post URL, in dark mode',
        sdk: `const toEmbed = (postUrl, theme = 'light') =>
  'https://platform.twitter.com/embed/Tweet.html?id=' +
  postUrl.match(/status\\/(\\d+)/)[1] +
  '&theme=' + theme

const { url } = await microlink.screenshot(
  toEmbed('${POST_URL}', 'dark'),
  {
    element: 'article',
    viewport: { width: 550, height: 800, deviceScaleFactor: 2 }
  }
)`,
        note: 'toEmbed reads the ID from an x.com or twitter.com link and picks the theme. The embed page sets its colors from theme, not from the browser color scheme. A 550 px [viewport](/docs/api/parameters/viewport) matches the width of the card, and the 2× pixel density keeps the text sharp.'
      },
      {
        label: '3 · The same request as a URL',
        request: {
          url: `${EMBED_URL}&theme=dark`,
          params: {
            screenshot: { element: 'article' },
            meta: false,
            viewport: VIEWPORT
          },
          pro: true
        },
        note: 'The URL form works from any language. meta: false skips the metadata of the embed page, which carries nothing useful, so the response holds only the screenshot.'
      },
      {
        label: '4 · What comes back',
        language: 'json',
        code: `{
  "status": "success",
  "data": {
    "url": "https://platform.twitter.com/embed/Tweet.html?id=2113776971603689874&theme=dark",
    "screenshot": {
      "url": "https://iad.microlink.io/d6b5MBlaZPX3Ztak…nOSA.png",
      "type": "png",
      "size": 592980,
      "size_pretty": "593 kB"
    }
  }
}`,
        note: 'A real response for the example post, trimmed to the fields this page uses. The screenshot URL is shortened here: it points to the PNG on the Microlink CDN, ready to download or to use in an img tag.'
      }
    ],
    params: [
      {
        name: 'screenshot.element',
        href: '/docs/api/parameters/screenshot/element',
        note: 'Crops the capture to one CSS selector. article is the post card on the embed page.'
      },
      {
        name: 'viewport',
        href: '/docs/api/parameters/viewport',
        note: 'Sets the width of the page and the pixel density. 550 px fits the embed card.'
      },
      {
        name: 'meta',
        href: '/docs/api/parameters/meta',
        note: 'Set to false to skip metadata extraction and get the screenshot faster.'
      },
      {
        name: 'embed',
        href: '/docs/api/parameters/embed',
        note: 'Set to screenshot.url to get the image itself instead of JSON, for example as the src of an img tag.'
      }
    ],
    outro:
      'A deleted or mistyped post does not raise an error. The embed page renders empty, the card is never found and the image comes back blank. When you capture links people paste, check the post first with the [tweet scraper](/use-cases/social-media/scrape-tweets): if author and date come back empty, skip the screenshot.'
  },
  why: {
    title: 'Why capture the embed page instead of x.com',
    intro:
      'The post page is built to send visitors to the app. The embed page is built to be shown on other websites, so it renders the same post the same way every time.',
    cards: [
      {
        kicker: 'No app prompt',
        title: 'The embed page is public by design.',
        body: 'X serves the embed page to every website that shows the post, so a browser without a session renders it in full: author, text, media, date and like count. A capture of the x.com page often comes back with the app modal or a replies banner on top.',
        note: 'To capture one post without writing code, the [tweet screenshot tool](/tools/tweet-screenshot) runs this same capture in the browser. To show the live post on a page instead of an image, the [tweet embed tool](/tools/embed-url/twitter-or-x) returns the official embed code.'
      },
      {
        kicker: 'The real post',
        title: 'X’s own rendering, not a recreation.',
        body: 'Screenshot generators redraw the text, the name and the avatar in their own template. This image is the card X itself draws, so the verified badge, the media and the counts are the ones X shows, in the light or dark theme you ask for.',
        note: 'The capture is a regular screenshot, so every option works on it, the same way you would [capture one element](/use-cases/website-screenshot/capture-element) or render [any page in dark mode](/use-cases/website-screenshot/dark-mode).'
      },
      {
        kicker: 'Hosted image',
        title: 'A PNG on a CDN, not a browser to run.',
        body: 'The response carries the URL of the image, ready for an img tag or a download. There is no browser to keep alive, and repeated requests for the same post are served from cache without counting against your quota.',
        note: 'When not to: threads, replies, a whole timeline, the full text of a long post or the video itself. This call captures one public post as a still image. The same approach works for [Instagram post screenshots](/use-cases/social-media/instagram-post-screenshots).'
      }
    ]
  },
  faq: [
    {
      question:
        'Is there a tweet screenshot API that works without an X account?',
      answer:
        'Yes. Build the embed URL from the post ID and send it to the Screenshot API with element set to article. You get a PNG of the post card with no X login, no developer app and no token involved. The only credential is your Microlink API key, and the free one is enough to start.'
    },
    {
      question: 'How do I screenshot a tweet in dark mode?',
      answer:
        'Add theme=dark to the embed URL. The embed page takes its colors from that parameter, not from the browser color scheme, so the same capture with theme=light or without the parameter returns the light card.'
    },
    {
      question: 'Does a tweet screenshot include the video and long text?',
      answer:
        'A video post comes back as a still frame with a play button, not as video. Long posts are cut where X adds its “Show more” link, as on any website that embeds them. To get the full text and the MP4 file as data, [scrape the tweet](/use-cases/social-media/scrape-tweets) instead.'
    },
    {
      question: 'What does the screenshot show for a deleted tweet?',
      answer:
        'A blank image inside a successful response: the embed page of a deleted post renders nothing, so the card is never found. Check the post with the [tweet scraper](/use-cases/social-media/scrape-tweets) first and skip the capture when author and date are empty.'
    },
    {
      question: 'Is it allowed to screenshot and share someone’s tweet?',
      answer:
        'The request reads only what X shows to a visitor who is not logged in, and it never signs in to an account. The text and the media still belong to their author: follow X’s terms, credit or link the original post, get permission before you use it commercially, and handle personal data under the law that applies to you.'
    }
  ],
  cta: {
    headlinePrefix: 'Ready to capture',
    headlineAccent: 'tweets as images',
    body: 'A clean PNG of the real post, in light or dark mode, from the URL of any public post on X. Get your free API key and capture your first post today.',
    href: '/screenshot',
    label: 'Screenshot a tweet'
  },
  howTo: {
    name: 'How to screenshot a tweet from your code',
    steps: [
      {
        title: 'Capture the embed page with the SDK',
        description:
          'Build the embed URL from the numeric ID of the post and call the screenshot method with element set to article and your API key.'
      },
      {
        title: 'Pick the theme and size the capture',
        description:
          'Add theme=dark to the embed URL for the dark card and pass a viewport 550 pixels wide with a device scale factor of 2 for a sharp image.'
      },
      {
        title: 'Call the same request as a URL',
        description:
          'Request the pro endpoint with url, screenshot.element, meta set to false and the viewport parameters, sending your API key in the x-api-key header.'
      },
      {
        title: 'Use the image',
        description:
          'Read the screenshot URL from the data object, and check the post with a metadata request first when the link may be deleted.'
      }
    ]
  }
}
