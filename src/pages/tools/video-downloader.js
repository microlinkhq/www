import React from 'react'
import { theme, layout } from 'theme'
import Layout from 'components/patterns/Layout'
import Meta from 'components/elements/Meta/Meta'
import { Hero } from 'components/pages/video-downloader/hero'
import { HowItWorks } from 'components/pages/video-downloader/how-it-works'
import { VideoApi } from 'components/pages/video-downloader/api'
import { VideoFaq } from 'components/pages/video-downloader/faq'
import { STRUCTURED_DATA } from 'components/pages/video-downloader/structured-data'

export const Head = () => (
  <Meta
    title='Video Downloader: Download a Video From a Link (MP4)'
    description='Free online video downloader. Paste a link from X, Facebook, TikTok or any page that plays its own video file and save the original, usually MP4. No app needed.'
    noSuffix
    structured={STRUCTURED_DATA}
  />
)

const VideoDownloaderTool = () => (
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
    <VideoApi />
    <VideoFaq css={theme({ pt: 0, px: 0 })} />
  </Layout>
)

export default VideoDownloaderTool
