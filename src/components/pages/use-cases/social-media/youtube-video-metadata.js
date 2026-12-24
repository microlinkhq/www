import { CACHE_TTL_RANGE } from '../../../../helpers/plan-timeouts'

const VIDEO_URL = 'https://www.youtube.com/watch?v=aqz-KE-bpKQ'

const FULL_DESCRIPTION =
  'window.ytInitialData.contents.twoColumnWatchNextResults.results.results.contents.find(item => item.videoSecondaryInfoRenderer).videoSecondaryInfoRenderer.attributedDescription.content'

export const CONTENT = {
  slug: 'social-media/youtube-video-metadata',
  head: {
    title: 'YouTube video metadata: title, channel and thumbnail',
    description:
      'Send a YouTube video or Short URL and get JSON back: title, description, channel, date, thumbnail and its colors. No Cloud project, no quota.'
  },
  hero: {
    title: 'Get YouTube video metadata from a URL',
    intro:
      'Get YouTube video metadata with one API call: send the URL of a video or a Short and get its title, description, channel, publish date and thumbnail back as JSON. The scope is one video per URL. It does not list the videos of a channel, read a playlist or search, and it does not return view, like or comment counts, so it fits link previews, video catalogs and agents that already hold the link.',
    cta: { label: 'Start with the Metadata API', href: '/metadata' }
  },
  problem: {
    eyebrow: 'The problem',
    title: 'One video’s details should not need a Cloud project',
    paragraphs: [
      'You have a YouTube link and you need the basics to show or store it: the title, the channel, when it went up and a thumbnail. Fetch the watch page from a server and you get a large app shell, and YouTube answers automated traffic with a sign-in check.',
      'The usual workarounds cost more than one video is worth. A hand-rolled YouTube scraper breaks every time the page changes. The official YouTube Data API needs a Google account, a Cloud project with the API enabled and a key, every call draws from a daily quota, and its videos.list method takes video IDs, so you parse the link first.',
      'Microlink reads the public video page for you. The [Metadata API](/metadata) returns the normalized fields, the [palette parameter](/docs/api/parameters/palette) adds the colors of the thumbnail, and with any API key, the free one included, the [built-in proxy](/features/proxy) resolves on its own when YouTube pushes back.'
    ]
  },
  how: {
    title: 'How to get YouTube video metadata from a URL',
    intro:
      'Watch, youtu.be and Shorts links take the same call, the one the [metadata guide](/docs/guides/metadata) describes for any URL. Start with the normalized fields, then add a rule when you need the whole description instead of its first lines.',
    steps: [
      {
        label: '1 · Video info with the SDK',
        sdk: `const { title, description, author, date, image } = await microlink.metadata(
  '${VIDEO_URL}',
  { palette: true }
)`,
        note: 'The call resolves to the normalized fields. On YouTube, author is the channel name and image is the thumbnail, with its palette when palette is on. description is the first lines of the description, cut with “…” the way YouTube shows it in search results.'
      },
      {
        label: '2 · The full description',
        sdk: `const { title, fullDescription } = await microlink.metadata(
  'https://youtu.be/aqz-KE-bpKQ',
  {
    data: {
      fullDescription: {
        evaluate: () =>
          window.ytInitialData.contents.twoColumnWatchNextResults.results.results.contents.find(
            item => item.videoSecondaryInfoRenderer
          ).videoSecondaryInfoRenderer.attributedDescription.content
      }
    }
  }
)`,
        note: 'The [evaluate](/docs/sdk/methods/extract/evaluate) rule reads the description from the data YouTube embeds in the watch page, with its line breaks. Long links come back shortened the way YouTube displays them. It works on watch and youtu.be URLs, not on /shorts/ ones, so send a Short as youtu.be/ plus its ID. The rule follows YouTube’s page structure, so check it returns a string before you rely on it.'
      },
      {
        label: '3 · The same request in any language',
        request: {
          url: VIDEO_URL,
          params: {
            palette: true,
            data: { fullDescription: { evaluate: FULL_DESCRIPTION } }
          },
          pro: true
        },
        note: 'The request returns both descriptions in one response. It targets the pro endpoint, so the proxy that comes with every API key is available when YouTube blocks the request.'
      },
      {
        label: '4 · What comes back',
        language: 'json',
        code: `{
  "status": "success",
  "data": {
    "title": "Big Buck Bunny 60fps 4K - Official Blender Foundation Short Film",
    "description": "UHD High Frame rate version of the iconic short film by Blender, Big Buck Bunny. More info: https://studio.blender.org/projects/big-buck-bunny/Learn more ab…",
    "author": "Blender",
    "date": "2014-11-10T14:05:55.000Z",
    "url": "https://www.youtube.com/watch?v=aqz-KE-bpKQ",
    "publisher": "YouTube",
    "image": {
      "url": "https://img.youtube.com/vi/aqz-KE-bpKQ/maxresdefault.jpg",
      "type": "jpg",
      "width": 1278,
      "height": 720,
      "palette": ["#376E66", "#79A09E", "#919A29", "#E8E6D3", "#B2DDF4", "#544D49"],
      "background_color": "#376E66"
    },
    "fullDescription": "UHD High Frame rate version of the iconic short film by Blender, Big Buck Bunny. More info: …\\n\\nLearn more about this UHD high frame-rate version at: http://bbb3d.renderfarming.net"
  }
}`,
        note: 'A real response for the example video, trimmed to the fields this page uses. The link inside fullDescription is shortened here. The thumbnail is the largest one the video has: 1280 pixels wide or close to it on recent videos, 480×360 on older ones.'
      }
    ],
    params: [
      {
        name: 'palette',
        href: '/docs/api/parameters/palette',
        note: 'Adds the dominant colors of the thumbnail and a background color that matches it.'
      },
      {
        name: 'data',
        href: '/docs/api/parameters/data',
        note: 'Your own fields next to the normalized ones. Here, one evaluate rule reads the full description.'
      },
      {
        name: 'proxy',
        href: '/docs/api/parameters/proxy',
        note: 'Automatic with any API key, no value needed. It resolves only when YouTube blocks the direct request.'
      },
      {
        name: 'ttl',
        href: '/docs/api/parameters/ttl',
        note: `Responses are cached for 24 hours by default. Set it from ${CACHE_TTL_RANGE} to match how often a title or thumbnail changes.`
      }
    ],
    outro:
      'A missing video does not raise an error. For an ID that does not exist the request succeeds, title becomes “- YouTube” and author, date and image come back null, so check author and date before you render or store anything.'
  },
  why: {
    title: 'Why use a YouTube scraper instead of the Data API',
    intro:
      'When the job is describing one video, the public page already has the answer. The rest is project setup and quota you do not need to own.',
    cards: [
      {
        kicker: 'No Cloud project',
        title: 'One API key instead of a project and a quota.',
        body: 'The YouTube Data API asks for a Google account, a Cloud project with the API enabled and credentials, and every request, invalid ones included, draws from a daily quota. Here the only credential is your Microlink API key, and the free one is enough to make the first request.',
        note: 'The video comes back in the same shape as any other URL, so it drops into the pipeline you already use to turn a [website into JSON](/use-cases/scraping/website-to-json).'
      },
      {
        kicker: 'Starts from the link',
        title: 'Watch, youtu.be and Shorts links all work.',
        body: 'videos.list identifies videos by ID, so every link has to be parsed first. Here the link is the input, and the response carries the canonical URL to deduplicate on, the watch URL for videos and the /shorts/ URL for Shorts.',
        note: 'To show the video instead of describing it, the [YouTube embed code tool](/tools/embed-url/youtube) returns the player, and the [Shorts embed tool](/tools/embed-url/youtube-shorts) a vertical one. To read what is said in it, [YouTube transcripts as Markdown](/use-cases/website-to-markdown/youtube-transcripts) use the same API key.'
      },
      {
        kicker: 'Thumbnail and colors',
        title: 'The thumbnail with its size and palette.',
        body: 'image points to the largest thumbnail the video has and carries its width and height, so you know whether it is HD before you lay it out. With palette on, the same call returns its dominant colors. Repeated requests for the same video are served from cache without counting against your quota.',
        note: 'When not to: channel video lists, playlists, search, view, like and comment counts, or the video file. This call reads one video from its URL. For those jobs, use the YouTube Data API. To match a card to the thumbnail, see [brand colors from any URL](/use-cases/website-metadata/brand-colors).'
      }
    ]
  },
  faq: [
    {
      question:
        'Can I get YouTube video metadata without the YouTube Data API?',
      answer:
        'Yes. Send the URL of a public video or Short to Microlink and the title, description, channel, date and thumbnail come back as JSON. There is no Google Cloud project, no YouTube key and no quota to request. The only credential is your Microlink API key.'
    },
    {
      question: 'Do I need an API key to scrape YouTube?',
      answer:
        'Use one. YouTube answers automated traffic with a sign-in check, and the proxy that gets past it resolves only on requests that carry an API key. The free key includes it, so you can test the whole flow before you pick a paid plan.'
    },
    {
      question: 'Why is the YouTube description cut off with an ellipsis?',
      answer:
        'The description field is the summary YouTube publishes for the page, its first lines ending in “…”. For the whole text, add the fullDescription rule shown above. It works on watch and youtu.be URLs and returns links the way YouTube displays them, shortened when they are long. A Short sent as a /shorts/ URL returns the summary only.'
    },
    {
      question: 'How do I get a YouTube thumbnail from a URL?',
      answer:
        'Read image.url from the response. It points to the largest thumbnail the video has, maxresdefault.jpg at about 1280×720 on recent videos and Shorts, and hqdefault.jpg at 480×360 on older uploads. The response includes width and height, so check them when you need HD.'
    },
    {
      question: 'Is it legal to scrape YouTube video metadata?',
      answer:
        'The request reads only what YouTube shows to a visitor who is not logged in, and it never signs in to an account. You are still responsible for how you use the result: follow YouTube’s terms, respect the rights of the creator over the title, the description and the thumbnail, and handle personal data under the law that applies to you.'
    }
  ],
  cta: {
    headlinePrefix: 'Ready to read',
    headlineAccent: 'YouTube videos as JSON',
    body: 'Title, description, channel, date and thumbnail from the URL of any public video or Short. Get your free API key and read your first video today.',
    href: '/metadata',
    label: 'Get video metadata'
  },
  howTo: {
    name: 'How to get YouTube video metadata from a URL',
    steps: [
      {
        title: 'Request the video info with the SDK',
        description:
          'Call the metadata method with the YouTube video URL, palette set to true and your API key. It resolves to the title, description, channel, date and thumbnail with its colors.'
      },
      {
        title: 'Add the full description',
        description:
          'Pass a data rule named fullDescription with an evaluate function that reads the description from the data YouTube embeds in the watch page.'
      },
      {
        title: 'Call the same request as a URL',
        description:
          'Request the pro endpoint with url, palette set to true and data.fullDescription.evaluate, sending your API key in the x-api-key header.'
      },
      {
        title: 'Check the response',
        description:
          'Read title, description, author, date, image and fullDescription from the data object, and confirm author and date are present before using the result.'
      }
    ]
  }
}
