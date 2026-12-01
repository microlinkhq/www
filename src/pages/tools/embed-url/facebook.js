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
  EmbedTool,
  FaqSection,
  WhyChoose,
  embedBreadcrumb,
  embedRobots
} from 'components/pages/embed-url'
import { KEYLESS_REQUESTS_PER_DAY } from 'helpers/free-tier'

const EXAMPLE_URL = 'https://www.facebook.com/photo/?fbid=122216444028063453'

const FEATURES_LIST = [
  {
    title: 'Native Facebook embed',
    description:
      'The real Facebook post with reactions, comments, and sharing — not a screenshot or static image.'
  },
  {
    title: 'Posts, videos & pages',
    description:
      'Handles all public Facebook content types including posts, videos, reels, and page embeds.'
  },
  {
    title: 'Preview card fallback',
    description:
      'When embed is restricted, the tool falls back to a styled card with image and description.'
  }
]

const HOW_IT_WORKS = [
  {
    icon: Globe,
    title: 'Paste a Facebook link',
    description:
      'Copy any facebook.com URL — posts, photos, videos, reels, or page links.'
  },
  {
    icon: Code,
    title: 'Get the embed code',
    description:
      'The tool detects the content type and generates the correct embed HTML.'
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
    title: 'No Facebook SDK setup',
    description:
      'Skip the App ID and JavaScript SDK configuration. Paste a link and get working embed code instantly.'
  },
  {
    title: 'Posts, videos & pages',
    description:
      'Works with all Facebook content — posts, photos, videos, reels, and public page embeds.'
  },
  {
    title: 'Customizable preview card',
    description: (
      <>
        Switch to Card mode to get a styled preview with image and description.
        Customize colors, fonts, and layout — or use the{' '}
        <Link href='/tools/embed-url'>full embed tool</Link> for advanced
        options.
      </>
    )
  },
  {
    title: 'Free, no signup',
    description: `Generate up to ${KEYLESS_REQUESTS_PER_DAY} Facebook embeds per day for free. No login, no API key, no watermarks.`
  }
]

const FAQ_QUESTIONS = [
  {
    question: 'How do I embed a Facebook post on my website?',
    answer:
      "Paste any Facebook post URL into the tool above and click Generate. You'll get a ready-to-paste embed HTML snippet. Copy it and add it to your HTML, blog, CMS, or MDX file."
  },
  {
    question: 'Can I embed Facebook videos?',
    answer:
      'Yes. Paste any Facebook video URL and the tool will generate the correct embed code. The video player will include playback controls and fullscreen support.'
  },
  {
    question: 'Does the post need to be public?',
    answer:
      'Yes. Only public Facebook posts can be embedded. If a post is set to Friends Only or has restricted visibility, the embed will not load. The tool will fall back to a preview card when possible.'
  },
  {
    question: 'Is this free?',
    answer: `Yes — ${KEYLESS_REQUESTS_PER_DAY} requests per day, no login, no credit card. Facebook embeds are resolved instantly from cache after the first request.`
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
      Facebook embed code generator
    </Heading>
    <Caption
      forwardedAs='h2'
      css={theme({
        pt: [2, 2, 3, 3],
        px: 3,
        maxWidth: layout.large
      })}
    >
      Paste any Facebook URL — get a ready-to-paste embed or custom preview card
      for posts and videos.
    </Caption>
  </Flex>
)

export const Head = () => (
  <Meta
    title='Facebook Embed Code Generator — Embed Posts & Videos'
    noSuffix
    description='Free Facebook embed code generator. Paste any Facebook URL — get a ready-to-paste embed for posts, videos, and pages. No signup, no API key.'
    robots={embedRobots('facebook')}
    structured={[
      {
        '@context': 'https://schema.org',
        '@type': 'SoftwareApplication',
        '@id': 'https://microlink.io/tools/embed-url/facebook',
        name: 'Facebook Embed Code Generator',
        description:
          'Free Facebook embed code generator. Paste any Facebook URL and get a ready-to-paste embed for posts, videos, and pages.',
        url: 'https://microlink.io/tools/embed-url/facebook',
        image: 'https://cdn.microlink.io/logo/banner.jpeg',
        applicationCategory: ['DeveloperApplication', 'UtilitiesApplication'],
        keywords: [
          'embed facebook post',
          'facebook embed code',
          'facebook embed code generator',
          'embed facebook video',
          'facebook post embed html',
          'facebook embed generator',
          'facebook iframe code',
          'embed facebook on website'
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
        mainEntity: [
          {
            '@type': 'Question',
            name: 'How do I embed a Facebook post on my website?',
            acceptedAnswer: {
              '@type': 'Answer',
              text: "Paste any Facebook post URL into the tool and click Generate. You'll get a ready-to-paste embed HTML snippet. Copy it and add it to your HTML, blog, CMS, or MDX file."
            }
          },
          {
            '@type': 'Question',
            name: 'Can I embed Facebook videos?',
            acceptedAnswer: {
              '@type': 'Answer',
              text: 'Yes. Paste any Facebook video URL and the tool will generate the correct embed code. The video player will include playback controls and fullscreen support.'
            }
          },
          {
            '@type': 'Question',
            name: 'Does the post need to be public?',
            acceptedAnswer: {
              '@type': 'Answer',
              text: 'Yes. Only public Facebook posts can be embedded. If a post is set to Friends Only or has restricted visibility, the embed will not load. The tool will fall back to a preview card when possible.'
            }
          },
          {
            '@type': 'Question',
            name: 'Is this free?',
            acceptedAnswer: {
              '@type': 'Answer',
              text: `Yes — ${KEYLESS_REQUESTS_PER_DAY} requests per day, no login, no credit card. Facebook embeds are resolved instantly from cache after the first request.`
            }
          }
        ]
      },
      embedBreadcrumb({ name: 'Facebook', slug: 'facebook' })
    ]}
  />
)

const FacebookEmbedPage = () => (
  <Layout>
    <Hero />
    <EmbedTool initialUrl={EXAMPLE_URL} provider='facebook' />
    <HowItWorks
      title='How to embed a Facebook post'
      steps={HOW_IT_WORKS}
      variant='compact'
    />
    <WhyChoose
      heading='Why use our Facebook embed code generator'
      reasons={REASON_TO_USE}
      accentColor='#1877F2'
    />
    <Features
      css={theme({ px: 4, py: SECTION_VERTICAL_SPACING })}
      title={
        <Subhead css={{ width: '100%', textAlign: 'left' }}>
          Facebook Embed{' '}
          <span
            css={{
              display: 'block',
              color: '#1877F2',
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
          Powered by the <Link href='/embed'>Microlink Embed API</Link> — the
          same infrastructure handling embeds at scale.
        </>
      }
      features={FEATURES_LIST}
    />
    <FaqSection questions={FAQ_QUESTIONS} />
  </Layout>
)

export default FacebookEmbedPage
