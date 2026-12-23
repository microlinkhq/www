import React from 'react'
import { Link } from 'components/elements/Link'
import {
  EmbedSnippets,
  ProviderSubtool,
  providerHead
} from 'components/pages/embed-url'
import { ToolApi } from 'components/patterns/Tools/ToolApi'

const EXAMPLE_URL = 'https://www.youtube.com/shorts/_hFKxXG_SrY'

const SHORTS_SNIPPETS = [
  {
    heading: 'YouTube Shorts embed code',
    description:
      'Replace VIDEO_ID with the 11 characters after /shorts/ in the link. The iframe fills its container up to 360px wide and keeps the vertical 9:16 shape on phones and desktops.',
    language: 'html',
    code: `<iframe
  src="https://www.youtube.com/embed/VIDEO_ID"
  title="YouTube Shorts player"
  style="width: 100%; max-width: 360px; aspect-ratio: 9 / 16; border: 0"
  allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
  allowfullscreen
></iframe>`
  }
]

const data = {
  name: 'YouTube Shorts',
  slug: 'youtube-shorts',
  color: '#FF0000',
  exampleUrl: EXAMPLE_URL,
  metaTitle: 'Embed YouTube Shorts: Free Shorts Embed Code Generator',
  metaDescription:
    'Embed YouTube Shorts on any website. Paste a Shorts link and get a vertical 9:16 player, ready to copy and paste. Free, no signup, no API key.',
  keywords: [
    'embed youtube shorts',
    'how to embed youtube shorts',
    'youtube shorts embed',
    'youtube shorts embed code',
    'embed shorts on website',
    'youtube shorts iframe'
  ],
  heroTitle: 'Embed YouTube Shorts',
  heroSubtitle:
    'Paste a YouTube Shorts link. Get a vertical 9:16 player, ready to paste into any page.',
  howItWorksHeading: 'How to embed YouTube Shorts',
  howItWorksSteps: [
    {
      title: 'Paste a Shorts link',
      description:
        'Copy a youtube.com/shorts/ link from your browser and paste it above.'
    },
    {
      title: 'Get the vertical player',
      description:
        'The tool reads the video ID and builds the YouTube player in a 9:16 box, at most 360px wide.'
    },
    {
      title: 'Copy & paste',
      description:
        'Click Copy code, then paste the HTML into your blog, docs, CMS, or any HTML editor.'
    }
  ],
  explanationHeading: 'Why use this YouTube Shorts embed tool',
  reasons: [
    {
      title: 'Shorts links refuse iframes',
      description:
        'YouTube serves youtube.com/shorts/ pages with X-Frame-Options: SAMEORIGIN, so that link shows an error inside an iframe. The tool swaps it for the /embed/ player, which loads on any site.'
    },
    {
      title: 'Vertical, not letterboxed',
      description:
        'A 16:9 embed puts black bars around a Short. The generated wrapper keeps the 9:16 shape and stops at 360px wide, so it does not fill a desktop column.'
    },
    {
      title: 'Regular videos too',
      description: (
        <>
          Paste a watch or youtu.be link and you get a 16:9 player instead. For
          regular videos, playlists and live streams, use the{' '}
          <Link href='/tools/embed-url/youtube'>
            YouTube embed code generator
          </Link>
          .
        </>
      )
    },
    {
      title: 'Free, no signup',
      description:
        'The embed code is built in your browser, without an API request. No login, no API key, no watermarks.'
    }
  ],
  features: [
    {
      title: 'Native YouTube player',
      description:
        "YouTube's real player, not a screenshot or a thumbnail. Viewers play the Short without leaving your page."
    },
    {
      title: 'Responsive vertical box',
      description:
        'The player takes the width of its container up to 360px and keeps the 9:16 ratio at every screen size.'
    },
    {
      title: 'Plain HTML',
      description:
        'One div and one iframe, no script to load. It works in any CMS, static site, or MDX file that accepts HTML.'
    }
  ],
  relatedLinks: [
    { href: '/tools/embed-url/youtube', label: 'YouTube' },
    { href: '/tools/embed-url/tiktok', label: 'TikTok' },
    { href: '/tools/embed-url/instagram', label: 'Instagram' }
  ],
  faq: [
    {
      question: 'How do I embed YouTube Shorts on my website?',
      answer:
        'Paste the Shorts link into the tool above and click Generate. Copy the HTML it returns and paste it into your page, blog, CMS, or MDX file. The player keeps the vertical 9:16 shape.'
    },
    {
      question: 'Why does a youtube.com/shorts/ link not work in an iframe?',
      answer:
        'YouTube sends the Shorts page with X-Frame-Options: SAMEORIGIN, which tells browsers not to show it inside another site. The player you can embed lives at youtube.com/embed/ followed by the same 11-character video ID.'
    },
    {
      question: 'How do I make a YouTube Shorts embed responsive?',
      answer:
        'Give the iframe width: 100%, a max-width such as 360px, and aspect-ratio: 9 / 16, and drop its fixed width and height. The HTML from this tool is already a vertical box: a wrapper at most 360px wide.'
    },
    {
      question: 'Can I embed a Short from a youtu.be link?',
      answer:
        'A youtu.be or watch link does not say the video is a Short, so the tool returns a 16:9 player. Paste the youtube.com/shorts/ link to get the vertical player.'
    },
    {
      question: 'Is the YouTube Shorts embed generator free?',
      answer:
        'Yes. No login, no API key, no watermarks. The embed code for a YouTube link is built in your browser, so it does not use any of your daily requests.'
    }
  ]
}

export const Head = () => providerHead(data)

const YouTubeShortsPage = () => (
  <ProviderSubtool {...data}>
    <EmbedSnippets
      id='embed-code'
      title='How to embed YouTube Shorts by hand'
      caption={
        <>
          Swap <b>/shorts/</b> for <b>/embed/</b> in the link and give the
          iframe a vertical box.
        </>
      }
      snippets={SHORTS_SNIPPETS}
    />
    <ToolApi
      title='Embed YouTube Shorts from your code'
      caption={
        <>
          Send a Shorts URL from your backend with <b>iframe</b> on and get
          YouTube&apos;s own embed HTML back, already sized vertical.
        </>
      }
      mqlCode={{ url: EXAMPLE_URL, iframe: true }}
      docsHref='/docs/api/parameters/iframe'
    />
  </ProviderSubtool>
)

export default YouTubeShortsPage
