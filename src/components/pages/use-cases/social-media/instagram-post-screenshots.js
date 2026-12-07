const POST_URL = 'https://www.instagram.com/p/DKxwlfeyIbc/'

const EMBED_URL = `${POST_URL}embed/captioned/`

const VIEWPORT = { width: 540, height: 960, deviceScaleFactor: 2 }

export const CONTENT = {
  slug: 'social-media/instagram-post-screenshots',
  head: {
    title: 'Instagram post screenshot without the login wall',
    description:
      'Turn the URL of a public Instagram post or Reel into a clean PNG with the photo, the likes and the caption. One API call, no login, no Instagram account.'
  },
  hero: {
    title: 'How to screenshot an Instagram post as an image',
    intro:
      'To take an Instagram post screenshot from code, add embed/captioned/ to the post URL and send it to the Screenshot API: you get back a hosted PNG with the photo, the like count and the caption, and no login wall. The scope is one public post or Reel per request. Stories, profiles and private posts are out of reach, and a Reel comes back as its cover frame, not as video.',
    cta: { label: 'Start with the Screenshot API', href: '/screenshot' }
  },
  problem: {
    eyebrow: 'The problem',
    title: 'A plain Instagram post screenshot shows the app modal',
    paragraphs: [
      'You need a post as an image: for a moderation archive, a client report, a newsletter or a wall of customer mentions. Capture the post URL from a server and the image shows Instagram’s “See this post in the app” modal on top of the post, or the login page instead of it.',
      'The usual workarounds do not scale. Capturing by hand takes a person per post, and a headless browser signed in to an account gets that account flagged. The official Instagram API is built for professional accounts you own or manage: it needs a Meta app and OAuth tokens, and App Review before it serves anything about accounts you do not manage.',
      'A public post also has an embed page, the one Instagram serves to websites that show the post, and it renders without a login. The [Screenshot API](/screenshot) opens that page and, with [full page capture](/docs/api/parameters/screenshot/fullPage), returns the whole card as one image. An account can turn embeds off, and then the page does not show its posts.'
    ],
    figure: {
      request: {
        url: EMBED_URL,
        params: {
          screenshot: { fullPage: true },
          meta: false,
          embed: 'screenshot.url',
          viewport: VIEWPORT
        }
      },
      alt: 'The embed card of a NASA Science Instagram post: the photo, 560 likes and the full caption',
      width: 1080,
      height: 2032,
      maxWidth: '360px',
      caption:
        'Generated live by the API call below: the embed page of the post, captured full page at a 540 px wide viewport and 2× pixel density.'
    }
  },
  how: {
    title: 'How to capture an Instagram post from its URL',
    intro:
      'A post and a Reel take the same call. Point the capture at the embed page, then size it the way the [screenshot guide](/docs/guides/screenshot) describes for any page.',
    steps: [
      {
        label: '1 · Screenshot the post with the SDK',
        sdk: `const { url, width, height } = await microlink.screenshot(
  '${EMBED_URL}',
  { fullPage: true }
)`,
        note: 'The call resolves to the hosted PNG and its size. fullPage grows the capture to the height of the card, so the caption is never cut.'
      },
      {
        label: '2 · Any post URL, at the width of the card',
        sdk: `const toEmbed = postUrl => {
  const url = new URL(postUrl)
  url.search = ''
  url.hash = ''
  url.pathname = url.pathname.replace(/\\/?$/, '/embed/captioned/')
  return url.toString()
}

const { url, width, height } = await microlink.screenshot(
  toEmbed('${POST_URL}'),
  {
    fullPage: true,
    viewport: { width: 540, height: 960, deviceScaleFactor: 2 }
  }
)`,
        note: 'toEmbed accepts the link as people paste it, with or without the trailing slash, a share query or a #fragment. A 540 px [viewport](/docs/api/parameters/viewport) matches the width of the card, and the 2× pixel density keeps the text sharp: the example comes back at 1080×2032.'
      },
      {
        label: '3 · The same request as a URL',
        request: {
          url: EMBED_URL,
          params: {
            screenshot: { fullPage: true },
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
    "url": "https://www.instagram.com/p/DKxwlfeyIbc/embed/captioned/",
    "screenshot": {
      "url": "https://iad.microlink.io/Y6li7alc…JA.png",
      "type": "png",
      "size": 1571952,
      "size_pretty": "1.57 MB",
      "width": 1080,
      "height": 2032
    }
  }
}`,
        note: 'A real response for the example post. The screenshot URL is shortened here: it points to the PNG on the Microlink CDN, ready to download or to use in an img tag.'
      }
    ],
    params: [
      {
        name: 'screenshot.fullPage',
        href: '/docs/api/parameters/screenshot/fullPage',
        note: 'Captures the whole card, from the author to the comment box, whatever the length of the caption.'
      },
      {
        name: 'viewport',
        href: '/docs/api/parameters/viewport',
        note: 'Sets the width of the capture and the pixel density. 540 px fits the embed card.'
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
      'A deleted or mistyped post does not raise an error. The request succeeds and the image shows Instagram’s “The link to this photo or video may be broken” page. When you capture links people paste, check the post first with the [Instagram post scraper](/use-cases/social-media/instagram-post-scraper): if author and date come back empty, skip the screenshot.'
  },
  why: {
    title: 'Why capture the embed page instead of the post page',
    intro:
      'The post page is built to send visitors to the app. The embed page is built to be shown on other websites, so it renders the same post for anyone.',
    cards: [
      {
        kicker: 'No login wall',
        title: 'The embed page is public by design.',
        body: 'Instagram serves the embed page to every website that shows the post, so a browser without a session renders it in full: author, photo, like count and caption. The post page shows the same content under a modal that asks for the app.',
        note: 'To show the live post on a page instead of an image, the [Instagram embed code tool](/tools/embed-url/instagram) returns the official embed.'
      },
      {
        kicker: 'No Meta app',
        title: 'One API key instead of an app, tokens and a review.',
        body: 'The official Instagram API asks for a registered Meta app, OAuth tokens that expire and App Review before it serves accounts you do not manage. Here the only credential is your Microlink API key, and the free one is enough to make the first capture.',
        note: 'The capture is a regular screenshot, so every option works on it, the same way you would [capture one element](/use-cases/website-screenshot/capture-element) of any other page.'
      },
      {
        kicker: 'Hosted image',
        title: 'A PNG on a CDN, not a browser to run.',
        body: 'The response carries the URL of the image with its width and height. There is no browser to keep alive, and a repeated request for the same post within the cache window (24 hours by default) is served from cache, which does not count against your quota.',
        note: 'When not to: Stories, profiles, private posts or the video of a Reel. This call captures one public post or Reel as a still image. To read the numbers as data, [scrape the Instagram profile](/use-cases/social-media/instagram-profile-scraper) or the post instead.'
      }
    ]
  },
  faq: [
    {
      question: 'Does Instagram notify someone when you screenshot their post?',
      answer:
        'No: Instagram only flags screenshots of disappearing photos and videos sent in direct messages, and this capture is taken by a remote browser that never signs in to an account, so there is no one to notify.'
    },
    {
      question:
        'Can I take an Instagram post screenshot without the Instagram API?',
      answer:
        'Yes. Add embed/captioned/ to the URL of a public post and send it to the Screenshot API with fullPage. You get a PNG of the photo, the like count and the caption, with no Meta app, no access token and no Instagram login involved.'
    },
    {
      question: 'Does the Instagram post screenshot work with Reels?',
      answer:
        'Yes, with the same call. The image shows the cover frame of the Reel with a play button, the like count and the caption, not the video itself. Private posts and Stories are out of scope: only posts Instagram shows to visitors who are not logged in can be captured.'
    },
    {
      question: 'What does the screenshot show for a deleted Instagram post?',
      answer:
        'Instagram’s error page, “The link to this photo or video may be broken, or the post may have been removed”, inside a successful response. Check the post with the [Instagram post scraper](/use-cases/social-media/instagram-post-scraper) first and skip the capture when author and date are empty.'
    },
    {
      question: 'Is it allowed to screenshot someone’s Instagram post?',
      answer:
        'The request reads only what Instagram shows to a visitor who is not logged in, and it never signs in to an account. The photo and the caption still belong to their author: follow Instagram’s terms, get permission before you republish the image, and handle personal data under the law that applies to you.'
    }
  ],
  cta: {
    headlinePrefix: 'Ready to capture',
    headlineAccent: 'Instagram posts as images',
    body: 'A clean PNG with the photo, the likes and the caption from the URL of a public post or Reel. Get your free API key and capture your first post today.',
    href: '/screenshot',
    label: 'Screenshot a post'
  },
  howTo: {
    name: 'How to screenshot an Instagram post as an image',
    steps: [
      {
        title: 'Capture the embed page with the SDK',
        description:
          'Add embed/captioned/ to the Instagram post or Reel URL and call the screenshot method with fullPage set to true and your API key.'
      },
      {
        title: 'Size the capture to the card',
        description:
          'Build the embed URL from any pasted post link and pass a viewport 540 pixels wide with a device scale factor of 2 for a sharp image.'
      },
      {
        title: 'Call the same request as a URL',
        description:
          'Request the pro endpoint with url, screenshot.fullPage, meta set to false and the viewport parameters, sending your API key in the x-api-key header.'
      },
      {
        title: 'Use the image',
        description:
          'Read the screenshot URL, width and height from the data object, and check the post with a metadata request first when the link may be deleted.'
      }
    ]
  }
}
