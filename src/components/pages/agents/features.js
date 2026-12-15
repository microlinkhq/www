import React from 'react'

import Subhead from 'components/elements/Subhead'
import { Link } from 'components/elements/Link'
import Features from 'components/patterns/Features/Features'
import { theme } from 'theme'

const FEATURES = [
  {
    title: 'screenshot',
    description:
      'Ask your AI to screenshot any page and get back a CDN URL in seconds. Full-page, element crops, animated capture, device emulation, browser overlays, custom CSS/JS.'
  },
  {
    title: 'pdf',
    description:
      'Turn any URL into a downloadable PDF on demand. Your AI controls paper size, margins, orientation, scale, and page range. No headless browser setup required.'
  },
  {
    title: 'markdown',
    description:
      'Any webpage, clean Markdown output. 80% fewer tokens than raw HTML. Feed articles, docs, and research straight into your LLM context window.'
  },
  {
    title: 'extract',
    description:
      'The power tool. Scrape custom fields with CSS selectors and compose a screenshot, a PDF, and metadata in a single request. Structured JSON back.'
  },
  {
    title: 'metadata',
    description:
      'Fast, normalized metadata from any URL: title, description, author, date, and image. Plus a dedicated logo tool for pulling brand assets.'
  },
  {
    title: 'video & audio',
    description:
      'Extract a direct playable source from any media page. Video covers YouTube, Vimeo, TikTok, and Instagram; audio covers SoundCloud, Spotify, Mixcloud, and more.'
  },
  {
    title: 'search',
    description:
      'Google as structured data. Ranked results, knowledge graph, people-also-ask, and related searches, across news, images, videos, places, and shopping.'
  },
  {
    title: 'function',
    description:
      "Run your own JavaScript inside Microlink's server-side browser sandbox. Automate the clicks, scrolls, and scraping the API doesn't cover out of the box."
  },
  {
    title: 'technologies',
    description:
      'Detect the full stack behind any site via Wappalyzer: frameworks, CDNs, analytics, and e-commerce platforms your competitors are running.'
  },
  {
    title: 'lighthouse',
    description:
      'Audit any URL for performance, accessibility, best practices, and SEO with Google Lighthouse. Every failing rule listed, before launch not after.'
  },
  {
    title: 'collect',
    description:
      'Pull every link, image, video, audio source, or email address off a page in one call. Absolute, deduped arrays, ready to crawl or archive.'
  },
  {
    title: 'embed',
    description:
      'Get the oEmbed-ready iframe for YouTube, Tweets, CodePen, and hundreds more: the markup plus the scripts it needs, no manual wiring.'
  }
]

export const AgentFeatures = () => (
  <Features
    css={theme({ px: 4, py: [5, 5, 6, 6] })}
    title={
      <Subhead css={theme({ width: '100%', textAlign: 'left' })}>
        Twenty product tools.{' '}
        <span
          css={theme({
            display: 'block',
            color: '#7B61FF',
            width: '100%',
            textAlign: 'left'
          })}
        >
          Zero boilerplate.
        </span>
      </Subhead>
    }
    caption={
      <>
        Everything Microlink can do, available to your AI through natural
        language. No HTTP clients, no parsing layers, one free account. Read the{' '}
        <Link href='/docs/api/getting-started/mcp'>documentation</Link> for
        every tool.
      </>
    }
    features={FEATURES}
  />
)
