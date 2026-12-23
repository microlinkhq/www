import React from 'react'
import { Link } from 'components/elements/Link'
import { ProviderSubtool, providerHead } from 'components/pages/embed-url'
import { KEYLESS_REQUESTS_PER_DAY } from 'helpers/free-tier'

const EXAMPLE_URL = 'https://www.facebook.com/photo/?fbid=122216444028063453'

const data = {
  name: 'Facebook',
  slug: 'facebook',
  color: '#1877F2',
  exampleUrl: EXAMPLE_URL,
  metaTitle: 'Facebook Embed Code Generator: Embed Posts & Videos',
  metaDescription:
    'Free Facebook embed code generator. Paste any Facebook URL. Get a ready-to-paste embed for posts, videos, and pages. No signup, no API key.',
  generatedCard: true,
  software: {
    description:
      'Free Facebook embed code generator. Paste any Facebook URL and get a ready-to-paste embed for posts, videos, and pages.'
  },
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
  heroTitle: 'Facebook embed code generator',
  heroSubtitle:
    'Paste any Facebook URL. Get a ready-to-paste embed or custom preview card for posts and videos.',
  howItWorksHeading: 'How to embed a Facebook post',
  subheadSteps: true,
  howItWorksSteps: [
    {
      title: 'Paste a Facebook link',
      description:
        'Copy any facebook.com URL: posts, photos, videos, reels, or page links.'
    },
    {
      title: 'Get the embed code',
      description:
        'The tool detects the content type and generates the correct embed HTML.'
    },
    {
      title: 'Copy & paste',
      description:
        'Click Copy code, then paste the HTML into your blog, docs, CMS, or any HTML editor.'
    }
  ],
  explanationHeading: 'Why use our Facebook embed code generator',
  reasons: [
    {
      title: 'No Facebook SDK setup',
      description:
        'Skip the App ID and JavaScript SDK configuration. Paste a link and get working embed code instantly.'
    },
    {
      title: 'Posts, videos & pages',
      description:
        'Works with all Facebook content: posts, photos, videos, reels, and public page embeds.'
    },
    {
      title: 'Customizable preview card',
      description: (
        <>
          Switch to Card mode to get a styled preview with image and
          description. Customize colors, fonts, and layout, or use the{' '}
          <Link href='/tools/embed-url'>full embed tool</Link> for advanced
          options.
        </>
      )
    },
    {
      title: 'Free, no signup',
      description: `Generate up to ${KEYLESS_REQUESTS_PER_DAY} Facebook embeds per day for free. No login, no API key, no watermarks.`
    }
  ],
  features: [
    {
      title: 'Native Facebook embed',
      description:
        'The real Facebook post with reactions, comments, and sharing, not a screenshot or static image.'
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
  ],
  faq: [
    {
      question: 'How do I embed a Facebook post on my website?',
      answer:
        "Paste any Facebook post URL into the tool above and click Generate. You'll get a ready-to-paste embed HTML snippet. Copy it and add it to your HTML, blog, CMS, or MDX file.",
      structuredAnswer:
        "Paste any Facebook post URL into the tool and click Generate. You'll get a ready-to-paste embed HTML snippet. Copy it and add it to your HTML, blog, CMS, or MDX file."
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
      answer: `Yes. ${KEYLESS_REQUESTS_PER_DAY} requests per day, no login, no credit card. Facebook embeds are resolved instantly from cache after the first request.`
    }
  ]
}

export const Head = () => providerHead(data)

const FacebookEmbedPage = () => <ProviderSubtool {...data} />

export default FacebookEmbedPage
