import { layout, theme, SECTION_VERTICAL_SPACING } from 'theme'
import React from 'react'
import { Globe, Code, Clipboard } from 'lucide-react'

import Flex from 'components/elements/Flex'
import Heading from 'components/elements/Heading'
import { Link } from 'components/elements/Link'
import Meta from 'components/elements/Meta/Meta'
import Subhead from 'components/elements/Subhead'

import Caption from 'components/patterns/Caption/Caption'
import Features from 'components/patterns/Features/Features'
import Layout from 'components/patterns/Layout'

import { HowItWorks } from 'components/pages/screenshot/tool/how-it-works'
import {
  EmbedSnippets,
  EmbedTool,
  FaqSection,
  WhyChoose,
  embedBreadcrumb,
  embedRobots
} from 'components/pages/embed-url'
import { KEYLESS_REQUESTS_PER_DAY } from 'helpers/free-tier'

const EXAMPLE_URL = 'https://www.youtube.com/watch?v=dQw4w9WgXcQ'

const FEATURES_LIST = [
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
]

const HOW_IT_WORKS = [
  {
    icon: Globe,
    title: 'Paste a YouTube link',
    description:
      'Copy any youtube.com or youtu.be URL: regular videos, shorts, playlists, or live streams.'
  },
  {
    icon: Code,
    title: 'Get the embed code',
    description:
      'The tool detects the video ID and generates the real YouTube player iframe HTML.'
  },
  {
    icon: Clipboard,
    title: 'Copy & paste',
    description:
      'Click Copy code, then paste the HTML into your blog, docs, CMS, or any HTML editor.'
  }
]

const REASON_TO_USE = [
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
]

const FAQ_QUESTIONS = [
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

const Hero = () => (
  <Flex
    as='section'
    id='hero'
    css={theme({
      flexDirection: 'column',
      alignItems: 'center',
      pt: [1],
      pb: SECTION_VERTICAL_SPACING
    })}
  >
    <Heading
      css={theme({
        px: [3, 3],
        maxWidth: layout.large
      })}
    >
      YouTube embed code generator
    </Heading>
    <Caption
      forwardedAs='h2'
      css={theme({
        pt: [2, 2, 3, 3],
        px: 3,
        maxWidth: layout.large
      })}
    >
      Paste any YouTube URL. Get a ready-to-paste iframe embed or custom preview
      card.
    </Caption>
  </Flex>
)

export const Head = () => (
  <Meta
    title='YouTube Embed Code Generator: Embed Any YouTube Video'
    noSuffix
    description='Free YouTube embed code generator. Paste any YouTube URL. Get a ready-to-paste iframe or custom preview card. Works with videos, shorts, playlists, and live streams. No signup.'
    robots={embedRobots('youtube')}
    structured={[
      {
        '@context': 'https://schema.org',
        '@type': 'SoftwareApplication',
        '@id': 'https://microlink.io/tools/embed-url/youtube',
        name: 'YouTube Embed Code Generator',
        description:
          'Free YouTube embed code generator. Paste any YouTube URL and get a ready-to-paste iframe player or custom preview card.',
        url: 'https://microlink.io/tools/embed-url/youtube',
        image: 'https://cdn.microlink.io/logo/banner.jpeg',
        applicationCategory: ['DeveloperApplication', 'UtilitiesApplication'],
        keywords: [
          'embed youtube video',
          'youtube embed code generator',
          'youtube embed code',
          'embed youtube video in website',
          'youtube iframe code',
          'youtube embed html',
          'youtube player embed'
        ],
        offers: {
          '@type': 'Offer',
          price: '0',
          priceCurrency: 'USD',
          description: `Free tier with ${KEYLESS_REQUESTS_PER_DAY} requests per day`
        }
      },
      {
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        mainEntity: FAQ_QUESTIONS.map(({ question, answer }) => ({
          '@type': 'Question',
          name: question,
          acceptedAnswer: { '@type': 'Answer', text: answer }
        }))
      },
      embedBreadcrumb({ name: 'YouTube', slug: 'youtube' })
    ]}
  />
)

const YouTubeEmbedPage = () => (
  <Layout>
    <Hero />
    <EmbedTool initialUrl={EXAMPLE_URL} provider='youtube' />
    <HowItWorks
      title='How to embed a YouTube video'
      steps={HOW_IT_WORKS}
      variant='compact'
    />
    <WhyChoose
      heading='Why use our YouTube embed code generator'
      reasons={REASON_TO_USE}
      accentColor='#FF0000'
    />
    <Features
      css={theme({ px: 4, py: SECTION_VERTICAL_SPACING })}
      title={
        <Subhead css={{ width: '100%', textAlign: 'left' }}>
          YouTube Embed{' '}
          <span
            css={{
              display: 'block',
              color: '#FF0000',
              width: '100%',
              textAlign: 'left'
            }}
          >
            with one click.
          </span>
        </Subhead>
      }
      caption={
        <>
          Powered by the <Link href='/embed'>Microlink Embed API</Link>, the
          same infrastructure handling embeds at scale.
        </>
      }
      features={FEATURES_LIST}
    />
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
    <FaqSection questions={FAQ_QUESTIONS} />
  </Layout>
)

export default YouTubeEmbedPage
