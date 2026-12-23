import React from 'react'
import { Link } from 'components/elements/Link'
import { ProviderSubtool, providerHead } from 'components/pages/embed-url'
import { KEYLESS_REQUESTS_PER_DAY } from 'helpers/free-tier'

const EXAMPLE_URL = 'https://www.instagram.com/reel/Cz37V8Qu__Y/'

const data = {
  name: 'Instagram',
  slug: 'instagram',
  color: '#E4405F',
  exampleUrl: EXAMPLE_URL,
  metaTitle: 'Instagram Embed Code Generator: Embed Posts & Reels',
  metaDescription:
    'Free Instagram embed code generator. Paste any Instagram URL. Get a ready-to-paste embed for posts, reels, and stories. No API setup, no signup.',
  generatedCard: true,
  software: {
    description:
      'Free Instagram embed code generator. Paste any Instagram URL and get a ready-to-paste embed for posts, reels, and stories.'
  },
  keywords: [
    'embed instagram post',
    'instagram embed code',
    'instagram embed code generator',
    'embed instagram reel',
    'instagram post embed html',
    'embed instagram on website',
    'instagram embed generator',
    'instagram iframe code'
  ],
  heroTitle: 'Instagram embed code generator',
  heroSubtitle:
    'Paste any Instagram URL. Get a ready-to-paste embed or custom preview card for posts, reels, and stories.',
  howItWorksHeading: 'How to embed an Instagram post',
  subheadSteps: true,
  howItWorksSteps: [
    {
      title: 'Paste an Instagram link',
      description:
        'Copy any instagram.com URL: posts, reels, stories, or profiles.'
    },
    {
      title: 'Get the embed code',
      description:
        'The tool resolves the Instagram oEmbed endpoint and returns the real embed HTML.'
    },
    {
      title: 'Copy & paste',
      description:
        'Click Copy code, then paste the HTML into your blog, newsletter, docs, or any HTML editor.'
    }
  ],
  explanationHeading: 'Why use our Instagram embed code generator',
  reasons: [
    {
      title: 'No Instagram API setup',
      description:
        'Skip the Facebook Developer portal and oEmbed token dance. Paste a URL, get embed HTML. Done.'
    },
    {
      title: 'Works with any public post',
      description:
        'Regular posts, carousels, reels, and IGTV. The tool handles all Instagram content types.'
    },
    {
      title: 'Customizable preview card',
      description: (
        <>
          Switch to Card mode to get a styled preview with image, caption, and
          author. Customize the look or use the{' '}
          <Link href='/tools/embed-url'>full embed tool</Link> for more options.
        </>
      )
    },
    {
      title: 'Free, no signup',
      description: `Generate up to ${KEYLESS_REQUESTS_PER_DAY} Instagram embeds per day for free. No login, no API key, no watermarks.`
    }
  ],
  features: [
    {
      title: 'Native Instagram embed',
      description:
        'Get the real Instagram embed with photo, caption, and interaction buttons, not a static screenshot.'
    },
    {
      title: 'Posts, Reels & Stories',
      description:
        'Paste any Instagram post, reel, or story URL. The tool detects the content type and returns the right embed.'
    },
    {
      title: 'Preview card fallback',
      description:
        'If the post is private or embedding is restricted, the tool generates a styled preview card with the available metadata.'
    }
  ],
  faq: [
    {
      question: 'How do I embed an Instagram post on my website?',
      answer:
        "Paste any Instagram post URL into the tool above and click Generate. You'll get a ready-to-paste HTML snippet with the real Instagram embed. Copy it and add it to your site."
    },
    {
      question: 'Can I embed Instagram Reels?',
      answer:
        'Yes. Paste any Instagram Reel URL and the tool generates the correct embed code. The reel plays inline with full Instagram controls.'
    },
    {
      question: 'Why does the embed show a preview card instead of the post?',
      answer:
        'If the Instagram account is private or the post restricts embedding, the tool falls back to a rich preview card with the available metadata. You can customize the card before copying.'
    },
    {
      question: 'Is the Instagram embed generator free?',
      answer: `Yes. ${KEYLESS_REQUESTS_PER_DAY} requests per day, no login, no credit card. Cached responses don't count against your limit.`
    }
  ]
}

export const Head = () => providerHead(data)

const InstagramEmbedPage = () => <ProviderSubtool {...data} />

export default InstagramEmbedPage
