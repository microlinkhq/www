import React from 'react'
import { Link } from 'components/elements/Link'
import {
  ToolApi,
  ProviderSubtool,
  providerHead
} from 'components/pages/embed-url'
import { KEYLESS_REQUESTS_PER_DAY } from 'helpers/free-tier'

const EXAMPLE_URL = 'https://www.tiktok.com/@zachking/video/6768504823336815877'

const data = {
  name: 'TikTok',
  slug: 'tiktok',
  color: '#010101',
  exampleUrl: EXAMPLE_URL,
  metaTitle: 'TikTok Embed Code Generator & API: Embed Any TikTok Video',
  metaDescription:
    'Free TikTok embed code generator. Paste any TikTok URL and get the official player embed for videos and profiles, or call the same embed API from your code. No signup.',
  generatedCard: true,
  software: {
    name: 'TikTok Embed Code Generator',
    description:
      'Free TikTok embed code generator. Paste any TikTok URL and get a ready-to-paste embed for videos and profiles.'
  },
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
  heroTitle: 'TikTok embed code generator',
  heroSubtitle:
    'Paste any TikTok URL. Get a ready-to-paste embed or custom preview card.',
  howItWorksHeading: 'How to embed a TikTok video',
  subheadSteps: true,
  howItWorksSteps: [
    {
      title: 'Paste a TikTok link',
      description:
        'Copy any TikTok video URL from the app or browser: regular videos, trending clips, or profile links.'
    },
    {
      title: 'Get the embed code',
      description:
        'The tool detects the video and generates the native TikTok player embed HTML.'
    },
    {
      title: 'Copy & paste',
      description:
        'Click Copy code, then paste the HTML into your blog, docs, CMS, or any HTML editor.'
    }
  ],
  explanationHeading: 'Why use our TikTok embed code generator',
  reasons: [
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
  ],
  features: [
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
  ],
  faq: [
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
}

export const Head = () => providerHead(data)

const TikTokEmbedPage = () => (
  <ProviderSubtool {...data}>
    <ToolApi
      title='TikTok embed API'
      caption={
        <>
          This tool is one API call. Send a TikTok video URL from your backend
          and get back the official TikTok player HTML, ready to drop into your
          page.
        </>
      }
      mqlCode={{ url: EXAMPLE_URL, iframe: true }}
      docsHref='/docs/api/parameters/iframe'
    />
  </ProviderSubtool>
)

export default TikTokEmbedPage
