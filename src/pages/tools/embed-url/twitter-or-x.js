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
import { ToolApi } from 'components/patterns/Tools/ToolApi'
import { KEYLESS_REQUESTS_PER_DAY } from 'helpers/free-tier'

const EXAMPLE_URL = 'https://x.com/NASA/status/2113776971603689874'

const FEATURES_LIST = [
  {
    title: 'Native tweet embed',
    description:
      'Get the real interactive tweet with likes, retweets, and replies, not a screenshot. Users can engage directly from the embed.'
  },
  {
    title: 'Works with X and Twitter URLs',
    description:
      'Accepts both x.com and twitter.com links. No need to convert or rewrite URLs. Paste either format and get working HTML.'
  },
  {
    title: 'Threads and quoted tweets',
    description:
      'Handles threads and quote tweets too. The embed preserves the full context of the conversation.'
  }
]

const HOW_IT_WORKS = [
  {
    icon: Globe,
    title: 'Paste a tweet link',
    description:
      'Copy any tweet URL from twitter.com or x.com: regular tweets, threads, or quoted posts.'
  },
  {
    icon: Code,
    title: 'Get the embed code',
    description:
      'The tool detects the tweet and returns the interactive embed HTML ready to use.'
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
    title: 'Both x.com and twitter.com',
    description:
      'No need to convert URLs between the old and new domains. Paste either format and the tool handles the rest.'
  },
  {
    title: 'Threads & quote tweets',
    description:
      'Handles all tweet types: single tweets, threads, quote tweets, and replies. The embed preserves the full context.'
  },
  {
    title: 'Customizable preview card',
    description: (
      <>
        Switch to Card mode to get a styled preview with image, text, and
        author. Customize colors, fonts, and layout, or use the{' '}
        <Link href='/tools/embed-url'>full embed tool</Link> for advanced
        options.
      </>
    )
  },
  {
    title: 'Free, no signup',
    description: `Generate up to ${KEYLESS_REQUESTS_PER_DAY} tweet embeds per day for free. No login, no API key, no watermarks.`
  }
]

const FAQ_QUESTIONS = [
  {
    question: 'How do I embed a tweet on my website?',
    answer:
      "Paste any tweet URL into the tool above and click Generate. You'll get a ready-to-paste HTML snippet with the interactive tweet embed. Copy it and add it to your HTML, blog, CMS, or MDX file."
  },
  {
    question: 'Does this work with X.com URLs?',
    answer:
      "Yes. The tool accepts both x.com and twitter.com URLs. You don't need to convert between the old and new domain. Paste either format and get the embed code."
  },
  {
    question: 'Can I embed a Twitter thread?',
    answer:
      'Yes. Paste the URL of any tweet in a thread and the tool will generate the embed code. The embedded tweet links back to the full thread on Twitter/X.'
  },
  {
    question: 'Is the Twitter embed generator free?',
    answer: `Yes. ${KEYLESS_REQUESTS_PER_DAY} requests per day, no login, no credit card. Tweet embeds are resolved instantly from cache after the first request.`
  },
  {
    question: 'What if the tweet is deleted?',
    answer:
      'If the tweet has been deleted or the account is suspended, the tool falls back to a preview card with whatever metadata is still available. The embed will show a notice that the tweet is no longer available.'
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
      Twitter embed code generator
    </Heading>
    <Caption
      forwardedAs='h2'
      css={theme({
        pt: [2, 2, 3, 3],
        px: 3,
        maxWidth: layout.large
      })}
    >
      Paste any tweet or X post URL. Get a ready-to-paste embed or custom
      preview card.
    </Caption>
  </Flex>
)

export const Head = () => (
  <Meta
    title='Twitter Embed Code Generator: Embed Tweets & X Posts'
    noSuffix
    description='Free Twitter embed code generator. Paste any tweet or X post URL. Get a ready-to-paste embed. Works with tweets, threads, and quoted posts. No signup.'
    robots={embedRobots('twitter-or-x')}
    structured={[
      {
        '@context': 'https://schema.org',
        '@type': 'SoftwareApplication',
        '@id': 'https://microlink.io/tools/embed-url/twitter-or-x',
        name: 'Twitter Embed Code Generator',
        description:
          'Free Twitter embed code generator. Paste any tweet or X post URL and get a ready-to-paste embed or custom preview card.',
        url: 'https://microlink.io/tools/embed-url/twitter-or-x',
        image: 'https://cdn.microlink.io/logo/banner.jpeg',
        applicationCategory: ['DeveloperApplication', 'UtilitiesApplication'],
        keywords: [
          'embed tweet',
          'twitter embed code',
          'twitter embed code generator',
          'embed x post',
          'tweet embed html',
          'x post embed code',
          'embed twitter post',
          'twitter iframe code'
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
            name: 'How do I embed a tweet on my website?',
            acceptedAnswer: {
              '@type': 'Answer',
              text: "Paste any tweet URL into the tool and click Generate. You'll get a ready-to-paste HTML snippet with the interactive tweet embed. Copy it and add it to your HTML, blog, CMS, or MDX file."
            }
          },
          {
            '@type': 'Question',
            name: 'Does this work with X.com URLs?',
            acceptedAnswer: {
              '@type': 'Answer',
              text: "Yes. The tool accepts both x.com and twitter.com URLs. You don't need to convert between the old and new domain. Paste either format and get the embed code."
            }
          },
          {
            '@type': 'Question',
            name: 'Can I embed a Twitter thread?',
            acceptedAnswer: {
              '@type': 'Answer',
              text: 'Yes. Paste the URL of any tweet in a thread and the tool will generate the embed code. The embedded tweet links back to the full thread on Twitter/X.'
            }
          },
          {
            '@type': 'Question',
            name: 'Is the Twitter embed generator free?',
            acceptedAnswer: {
              '@type': 'Answer',
              text: `Yes. ${KEYLESS_REQUESTS_PER_DAY} requests per day, no login, no credit card. Tweet embeds are resolved instantly from cache after the first request.`
            }
          },
          {
            '@type': 'Question',
            name: 'What if the tweet is deleted?',
            acceptedAnswer: {
              '@type': 'Answer',
              text: 'If the tweet has been deleted or the account is suspended, the tool falls back to a preview card with whatever metadata is still available. The embed will show a notice that the tweet is no longer available.'
            }
          }
        ]
      },
      embedBreadcrumb({ name: 'Twitter / X', slug: 'twitter-or-x' })
    ]}
  />
)

const TwitterEmbedPage = () => (
  <Layout>
    <Hero />
    <EmbedTool initialUrl={EXAMPLE_URL} provider='twitter-or-x' />
    <HowItWorks
      title='How to embed a tweet'
      steps={HOW_IT_WORKS}
      variant='compact'
    />
    <WhyChoose
      heading='Why use our Twitter embed code generator'
      reasons={REASON_TO_USE}
      accentColor='#1DA1F2'
    />
    <Features
      css={theme({ px: 4, py: SECTION_VERTICAL_SPACING })}
      title={
        <Subhead css={{ width: '100%', textAlign: 'left' }}>
          Twitter Embed{' '}
          <span
            css={{
              display: 'block',
              color: '#1DA1F2',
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
    <ToolApi
      title='Embed tweets from your code'
      caption={
        <>
          One API call returns the official X embed HTML. The same API can{' '}
          <Link href='/use-cases/social-media/scrape-tweets'>
            scrape the tweet
          </Link>{' '}
          or{' '}
          <Link href='/use-cases/social-media/tweet-screenshots'>
            screenshot it
          </Link>
          , and the{' '}
          <Link href='/tools/tweet-screenshot'>tweet screenshot tool</Link>{' '}
          saves one as a PNG.
        </>
      }
      mqlCode={{ url: EXAMPLE_URL, iframe: true }}
      docsHref='/docs/api/parameters/iframe'
    />
    <FaqSection questions={FAQ_QUESTIONS} />
  </Layout>
)

export default TwitterEmbedPage
