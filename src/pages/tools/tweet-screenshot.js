import React from 'react'
import { theme, layout } from 'theme'
import Layout from 'components/patterns/Layout'
import Meta from 'components/elements/Meta/Meta'
import { Hero } from 'components/pages/tweet-screenshot/hero'
import { HowItWorks } from 'components/pages/tweet-screenshot/how-it-works'
import { ScreenshotApi } from 'components/pages/tweet-screenshot/api'
import { ScreenshotFaq } from 'components/pages/tweet-screenshot/faq'
import { STRUCTURED_DATA } from 'components/pages/tweet-screenshot/structured-data'

export const Head = () => (
  <Meta
    title='Tweet Screenshot: Turn a Tweet Into an Image (PNG)'
    description='Free tweet screenshot generator. Paste the link to a post on X and download a PNG of the real post, in light or dark mode. No app, no login.'
    noSuffix
    structured={STRUCTURED_DATA}
  />
)

const TweetScreenshotTool = () => (
  <Layout
    css={theme({
      maxWidth: layout.small,
      width: '100%',
      minWidth: 0,
      mx: 'auto'
    })}
  >
    <Hero />
    <HowItWorks />
    <ScreenshotApi />
    <ScreenshotFaq css={theme({ pt: 0, px: 0 })} />
  </Layout>
)

export default TweetScreenshotTool
