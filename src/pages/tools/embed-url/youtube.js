import React from 'react'
import { Link } from 'components/elements/Link'
import {
  EmbedSnippets,
  ProviderSubtool,
  providerHead
} from 'components/pages/embed-url'
import { KEYLESS_REQUESTS_PER_DAY } from 'helpers/free-tier'

const EXAMPLE_URL = 'https://www.youtube.com/watch?v=dQw4w9WgXcQ'

const PLAYER_ALLOW =
  'accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share'

const EMBED_SNIPPETS = [
  {
    heading: 'Responsive YouTube embed',
    description:
      'Drop the fixed width and height that YouTube puts on its embed code. A full-width iframe with a 16:9 aspect ratio scales with its container on phones, laptops and wide screens.',
    language: 'html',
    code: `<iframe
  src="https://www.youtube.com/embed/VIDEO_ID"
  title="YouTube video player"
  style="width: 100%; aspect-ratio: 16 / 9; border: 0"
  allow="${PLAYER_ALLOW}"
  allowfullscreen
></iframe>`
  },
  {
    heading: 'Embed YouTube Shorts',
    description: (
      <>
        A youtube.com/shorts/ link refuses to load inside an iframe. Swap
        /shorts/ for /embed/ and give the player a vertical 9:16 box, capped in
        width so it does not fill a desktop column. The{' '}
        <Link href='/tools/embed-url/youtube-shorts'>
          YouTube Shorts embed tool
        </Link>{' '}
        does it from the link.
      </>
    ),
    language: 'html',
    code: `<iframe
  src="https://www.youtube.com/embed/VIDEO_ID"
  title="YouTube Shorts player"
  style="width: 100%; max-width: 360px; aspect-ratio: 9 / 16; border: 0"
  allow="${PLAYER_ALLOW}"
  allowfullscreen
></iframe>`
  }
]

const data = {
  name: 'YouTube',
  slug: 'youtube',
  color: '#FF0000',
  exampleUrl: EXAMPLE_URL,
  metaTitle: 'YouTube Embed Code Generator: Embed Any YouTube Video',
  metaDescription:
    'Free YouTube embed code generator. Paste any YouTube URL. Get a ready-to-paste iframe or custom preview card. Works with videos, shorts, playlists, and live streams. No signup.',
  generatedCard: true,
  software: {
    description:
      'Free YouTube embed code generator. Paste any YouTube URL and get a ready-to-paste iframe player or custom preview card.'
  },
  keywords: [
    'embed youtube video',
    'youtube embed code generator',
    'youtube embed code',
    'embed youtube video in website',
    'youtube iframe code',
    'youtube embed html',
    'youtube player embed'
  ],
  heroTitle: 'YouTube embed code generator',
  heroSubtitle:
    'Paste any YouTube URL. Get a ready-to-paste iframe embed or custom preview card.',
  howItWorksHeading: 'How to embed a YouTube video',
  subheadSteps: true,
  howItWorksSteps: [
    {
      title: 'Paste a YouTube link',
      description:
        'Copy any youtube.com or youtu.be URL: regular videos, shorts, playlists, or live streams.'
    },
    {
      title: 'Get the embed code',
      description:
        'The tool detects the video ID and generates the real YouTube player iframe HTML.'
    },
    {
      title: 'Copy & paste',
      description:
        'Click Copy code, then paste the HTML into your blog, docs, CMS, or any HTML editor.'
    }
  ],
  explanationHeading: 'Why use our YouTube embed code generator',
  reasons: [
    {
      title: 'No YouTube embed gymnastics',
      description:
        'No need to manually extract the video ID or build the embed URL. Paste any YouTube link format and get working HTML.'
    },
    {
      title: 'Works with shorts, playlists & live',
      description:
        'Regular videos, YouTube Shorts, playlist URLs, and live streams. The tool handles all YouTube link formats.'
    },
    {
      title: 'Customizable preview card',
      description: (
        <>
          Switch to Card mode to get a styled preview with thumbnail, title, and
          channel. Customize colors, fonts, and layout, or use the{' '}
          <Link href='/tools/embed-url'>full embed tool</Link> for advanced
          options.
        </>
      )
    },
    {
      title: 'Free, no signup',
      description: `Generate up to ${KEYLESS_REQUESTS_PER_DAY} YouTube embeds per day for free. No login, no API key, no watermarks.`
    }
  ],
  features: [
    {
      title: 'Native YouTube player',
      description:
        "Get YouTube's real interactive embed player, not a screenshot or preview image. Play, pause, fullscreen, and captions all work."
    },
    {
      title: 'Responsive by default',
      description:
        'The generated iframe uses a 16:9 aspect ratio wrapper that adapts to any container width. Paste it into any layout.'
    },
    {
      title: 'Card fallback for unlisted videos',
      description:
        'When a video restricts embedding, the tool falls back to a rich preview card with title, thumbnail, and channel info.'
    }
  ],
  faq: [
    {
      question: 'How do I embed a YouTube video on my website?',
      answer:
        "Paste any YouTube URL into the tool above and click Generate. You'll get a ready-to-paste iframe HTML snippet. Copy it and add it to your HTML, blog, CMS, or MDX file."
    },
    {
      question: 'Does this work with YouTube Shorts?',
      answer:
        'Yes. Paste any YouTube Shorts URL and the tool extracts the video ID and generates a vertical 9:16 player, capped at 360px wide so it does not fill a desktop column.'
    },
    {
      question: 'How do I make a YouTube embed responsive?',
      answer:
        'Give the iframe width: 100% and aspect-ratio: 16 / 9, and drop the fixed width and height attributes. The player then scales with its container on every screen. The code this tool generates is already responsive.'
    },
    {
      question: 'Can I embed a YouTube playlist?',
      answer:
        'Yes. Paste a playlist URL and the tool generates an embed player that loads the full playlist. Viewers can navigate between videos directly in the player.'
    },
    {
      question: 'Is the YouTube embed generator free?',
      answer: `Yes. ${KEYLESS_REQUESTS_PER_DAY} requests per day, no login, no credit card. YouTube embeds are resolved instantly from cache after the first request.`
    },
    {
      question: 'What if the video blocks embedding?',
      answer:
        "If the video owner has disabled embedding, the tool falls back to a rich preview card showing the thumbnail, title, and channel. You can customize the card's style before copying."
    }
  ]
}

export const Head = () => providerHead(data)

const YouTubeEmbedPage = () => (
  <ProviderSubtool {...data}>
    <EmbedSnippets
      id='shorts-and-responsive'
      title='Embed YouTube Shorts and responsive videos'
      caption={
        <>
          The tool already outputs both. To write the code by hand, replace{' '}
          <b>VIDEO_ID</b> with the 11 characters after <b>v=</b>,{' '}
          <b>youtu.be/</b> or <b>/shorts/</b> in the link.
        </>
      }
      snippets={EMBED_SNIPPETS}
    />
  </ProviderSubtool>
)

export default YouTubeEmbedPage
