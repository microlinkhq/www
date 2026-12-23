import React from 'react'
import { Link } from 'components/elements/Link'
import {
  ToolApi,
  ProviderSubtool,
  providerHead
} from 'components/pages/embed-url'
import { KEYLESS_REQUESTS_PER_DAY } from 'helpers/free-tier'

const EXAMPLE_URL = 'https://x.com/NASA/status/2113776971603689874'

const data = {
  name: 'Twitter',
  slug: 'twitter-or-x',
  color: '#1DA1F2',
  exampleUrl: EXAMPLE_URL,
  metaTitle: 'Twitter Embed Code Generator: Embed Tweets & X Posts',
  metaDescription:
    'Free Twitter embed code generator. Paste any tweet or X post URL. Get a ready-to-paste embed. Works with tweets, threads, and quoted posts. No signup.',
  generatedCard: true,
  software: {
    description:
      'Free Twitter embed code generator. Paste any tweet or X post URL and get a ready-to-paste embed or custom preview card.'
  },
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
  heroTitle: 'Twitter embed code generator',
  heroSubtitle:
    'Paste any tweet or X post URL. Get a ready-to-paste embed or custom preview card.',
  howItWorksHeading: 'How to embed a tweet',
  subheadSteps: true,
  howItWorksSteps: [
    {
      title: 'Paste a tweet link',
      description:
        'Copy any tweet URL from twitter.com or x.com: regular tweets, threads, or quoted posts.'
    },
    {
      title: 'Get the embed code',
      description:
        'The tool detects the tweet and returns the interactive embed HTML ready to use.'
    },
    {
      title: 'Copy & paste',
      description:
        'Click Copy code, then paste the HTML into your blog, docs, CMS, or any HTML editor.'
    }
  ],
  explanationHeading: 'Why use our Twitter embed code generator',
  reasons: [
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
  ],
  features: [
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
  ],
  faq: [
    {
      question: 'How do I embed a tweet on my website?',
      answer:
        "Paste any tweet URL into the tool above and click Generate. You'll get a ready-to-paste HTML snippet with the interactive tweet embed. Copy it and add it to your HTML, blog, CMS, or MDX file.",
      structuredAnswer:
        "Paste any tweet URL into the tool and click Generate. You'll get a ready-to-paste HTML snippet with the interactive tweet embed. Copy it and add it to your HTML, blog, CMS, or MDX file."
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
}

export const Head = () => providerHead({ ...data, name: 'Twitter / X' })

const TwitterEmbedPage = () => (
  <ProviderSubtool {...data}>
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
  </ProviderSubtool>
)

export default TwitterEmbedPage
