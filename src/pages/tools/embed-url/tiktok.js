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
  EmbedApi,
  EmbedTool,
  FaqSection,
  WhyChoose,
  embedBreadcrumb,
  embedRobots
} from 'components/pages/embed-url'
import { KEYLESS_REQUESTS_PER_DAY } from 'helpers/free-tier'

const EXAMPLE_URL = 'https://www.tiktok.com/@zachking/video/6768504823336815877'

const FEATURES_LIST = [
  {
    title: 'Native TikTok player',
    description:
      'The real TikTok video player with sound, likes, and sharing. Visitors can watch and interact without leaving your site.'
  },
  {
    title: 'Any TikTok link format',
    description:
      'Regular videos, trending videos, and user profiles. Paste any TikTok URL format and get working embed HTML.'
  },
  {
    title: 'Preview card fallback',
    description:
      'When the embed is restricted, you get a styled card with thumbnail and creator info instead of a broken player.'
  }
]

const HOW_IT_WORKS = [
  {
    icon: Globe,
    title: 'Paste a TikTok link',
    description:
      'Copy any TikTok video URL from the app or browser: regular videos, trending clips, or profile links.'
  },
  {
    icon: Code,
    title: 'Get the embed code',
    description:
      'The tool detects the video and generates the native TikTok player embed HTML.'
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
    title: 'No TikTok API needed',
    description:
      'Skip the developer portal and API keys. Paste any public TikTok URL and get the embed code instantly.'
  },
  {
    title: 'Works with any public video',
    description:
      'Any publicly available TikTok video can be embedded. The tool handles all URL formats and redirects.'
  },
  {
    title: 'Customizable preview card',
    description: (
      <>
        Switch to Card mode to get a styled preview with thumbnail and creator
        info. Customize colors, fonts, and layout, or use the{' '}
        <Link href='/tools/embed-url'>full embed tool</Link> for advanced
        options.
      </>
    )
  },
  {
    title: 'Free, no signup',
    description: `Generate up to ${KEYLESS_REQUESTS_PER_DAY} TikTok embeds per day for free. No login, no API key, no watermarks.`
  }
]

const FAQ_QUESTIONS = [
  {
    question: 'How do I embed a TikTok video on my website?',
    answer:
      "Paste any TikTok video URL into the tool above and click Generate. You'll get a ready-to-paste HTML snippet with the native TikTok player. Copy it and add it to your HTML, blog, CMS, or MDX file."
  },
  {
    question: 'Can I embed TikTok videos in WordPress?',
    answer:
      'Yes. Copy the generated embed code and paste it into a Custom HTML block in WordPress. The TikTok player will render directly in your post or page.'
  },
  {
    question: 'Does the embed play automatically?',
    answer:
      "Yes, muted. The code is TikTok's own player iframe with autoplay and mute switched on, because browsers block autoplay with sound. Visitors tap the player to turn the sound on."
  },
  {
    question: 'Is this the official TikTok embed?',
    answer:
      "Yes. Video links return TikTok's Embed Player, a 325×578 iframe served from tiktok.com that needs no extra script. Profile links return TikTok's blockquote embed, which loads TikTok's embed.js to draw the profile."
  },
  {
    question: 'Is the TikTok embed generator free?',
    answer: `Yes. ${KEYLESS_REQUESTS_PER_DAY} requests per day, no login, no credit card. TikTok embeds are resolved instantly from cache after the first request.`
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
      TikTok embed code generator
    </Heading>
    <Caption
      forwardedAs='h2'
      css={theme({
        pt: [2, 2, 3, 3],
        px: 3,
        maxWidth: layout.large
      })}
    >
      Paste any TikTok URL. Get a ready-to-paste embed or custom preview card.
    </Caption>
  </Flex>
)

export const Head = () => (
  <Meta
    title='TikTok Embed Code Generator & API: Embed Any TikTok Video'
    noSuffix
    description='Free TikTok embed code generator. Paste any TikTok URL and get the official player embed for videos and profiles, or call the same embed API from your code. No signup.'
    robots={embedRobots('tiktok')}
    structured={[
      {
        '@context': 'https://schema.org',
        '@type': 'SoftwareApplication',
        '@id': 'https://microlink.io/tools/embed-url/tiktok',
        name: 'TikTok Embed Code Generator',
        description:
          'Free TikTok embed code generator. Paste any TikTok URL and get a ready-to-paste embed for videos and profiles.',
        url: 'https://microlink.io/tools/embed-url/tiktok',
        image: 'https://cdn.microlink.io/logo/banner.jpeg',
        applicationCategory: ['DeveloperApplication', 'UtilitiesApplication'],
        keywords: [
          'embed tiktok video',
          'tiktok embed code',
          'tiktok embed code generator',
          'tiktok embed html',
          'embed tiktok on website',
          'tiktok video embed generator',
          'tiktok iframe code',
          'tiktok embed for blog'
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
      embedBreadcrumb({ name: 'TikTok', slug: 'tiktok' })
    ]}
  />
)

const TikTokEmbedPage = () => (
  <Layout>
    <Hero />
    <EmbedTool initialUrl={EXAMPLE_URL} provider='tiktok' />
    <HowItWorks
      title='How to embed a TikTok video'
      steps={HOW_IT_WORKS}
      variant='compact'
    />
    <WhyChoose
      heading='Why use our TikTok embed code generator'
      reasons={REASON_TO_USE}
      accentColor='#010101'
    />
    <Features
      css={theme({ px: 4, py: SECTION_VERTICAL_SPACING })}
      title={
        <Subhead css={{ width: '100%', textAlign: 'left' }}>
          TikTok Embed{' '}
          <span
            css={{
              display: 'block',
              color: '#010101',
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
    <EmbedApi
      title='TikTok embed API'
      caption={
        <>
          This tool is one API call. Send a TikTok video URL with <b>iframe</b>{' '}
          enabled and get the official player HTML, plus the caption, creator,
          date and cover image as JSON.
        </>
      }
      mqlCode={{ url: EXAMPLE_URL, iframe: true }}
      docsHref='/docs/api/parameters/iframe'
    />
    <FaqSection questions={FAQ_QUESTIONS} />
  </Layout>
)

export default TikTokEmbedPage
