import React from 'react'
import { Link } from 'components/elements/Link'
import { ProviderSubtool, providerHead } from 'components/pages/embed-url'
import { KEYLESS_REQUESTS_PER_DAY } from 'helpers/free-tier'

const EXAMPLE_URL = 'https://embed.figma.com/design/abc123/example'

const data = {
  name: 'Figma',
  slug: 'figma',
  color: '#F24E1E',
  exampleUrl: EXAMPLE_URL,
  metaTitle: 'Figma Embed Code Generator: Embed Designs & Prototypes',
  metaDescription:
    'Free Figma embed code generator. Paste any Figma URL. Get a ready-to-paste iframe for designs, prototypes, and FigJam boards. No signup.',
  generatedCard: true,
  software: {
    description:
      'Free Figma embed code generator. Paste any Figma URL and get a ready-to-paste iframe for designs, prototypes, and FigJam boards.'
  },
  keywords: [
    'embed figma',
    'figma embed code',
    'figma embed code generator',
    'figma iframe embed',
    'embed figma design',
    'figma prototype embed',
    'embed figma in website',
    'figma embed html'
  ],
  heroTitle: 'Figma embed code generator',
  heroSubtitle:
    'Paste any Figma URL. Get a ready-to-paste iframe embed or preview card for designs and prototypes.',
  howItWorksHeading: 'How to embed a Figma design',
  subheadSteps: true,
  howItWorksSteps: [
    {
      title: 'Paste a Figma link',
      description: 'Copy any Figma design, prototype, or FigJam URL.'
    },
    {
      title: 'Get the embed code',
      description: 'Detects the file type and generates the correct iframe.'
    },
    {
      title: 'Copy & paste',
      description:
        'Click Copy code, then paste the HTML into your blog, docs, CMS, or any HTML editor.'
    }
  ],
  explanationHeading: 'Why use our Figma embed code generator',
  reasons: [
    {
      title: 'No manual embed URL building',
      description: 'Paste any Figma URL format.'
    },
    {
      title: 'Prototypes play inline',
      description: 'Clickable prototypes work in the iframe.'
    },
    {
      title: 'Customizable preview card',
      description: (
        <>
          Switch to Card mode to get a styled preview with thumbnail and title.
          Customize colors, fonts, and layout, or use the{' '}
          <Link href='/tools/embed-url'>full embed tool</Link> for advanced
          options.
        </>
      )
    },
    {
      title: 'Free, no signup',
      description: `Generate up to ${KEYLESS_REQUESTS_PER_DAY} Figma embeds per day for free. No login, no API key, no watermarks.`
    }
  ],
  features: [
    {
      title: 'Interactive Figma viewer',
      description:
        'Users can zoom, pan, and navigate frames directly in the embed.'
    },
    {
      title: 'Designs, prototypes & FigJam',
      description: 'Works with all Figma file types.'
    },
    {
      title: 'Responsive iframe',
      description: 'The embed scales to fit any container width.'
    }
  ],
  faq: [
    {
      question: 'How do I embed a Figma design on my website?',
      answer:
        "Paste any Figma URL into the tool above and click Generate. You'll get a ready-to-paste iframe HTML snippet. Copy it and add it to your HTML, blog, CMS, or MDX file.",
      structuredAnswer:
        "Paste any Figma URL into the tool and click Generate. You'll get a ready-to-paste iframe HTML snippet. Copy it and add it to your HTML, blog, CMS, or MDX file."
    },
    {
      question: 'Does the prototype work in the embed?',
      answer:
        'Yes. Figma prototypes are fully interactive inside the iframe. Users can click through flows, navigate frames, and interact with the design just like in Figma.'
    },
    {
      question: 'Can I embed FigJam boards?',
      answer:
        'Yes. Paste a FigJam URL and the tool generates the correct embed code. Viewers can see the board contents directly in the iframe.'
    },
    {
      question: 'Is this free?',
      answer: `Yes. ${KEYLESS_REQUESTS_PER_DAY} requests per day, no login, no credit card. Figma embeds are resolved instantly from cache after the first request.`
    }
  ]
}

export const Head = () => providerHead(data)

const FigmaEmbedPage = () => <ProviderSubtool {...data} />

export default FigmaEmbedPage
