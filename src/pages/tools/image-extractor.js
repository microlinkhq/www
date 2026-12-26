import React from 'react'
import { theme, layout } from 'theme'
import Layout from 'components/patterns/Layout'
import Meta from 'components/elements/Meta/Meta'
import { Hero } from 'components/pages/image-extractor/hero'
import { HowItWorks } from 'components/pages/image-extractor/how-it-works'
import { ImagesApi } from 'components/pages/image-extractor/api'
import { ImagesFaq } from 'components/pages/image-extractor/faq'
import { STRUCTURED_DATA } from 'components/pages/image-extractor/structured-data'

export const Head = () => (
  <Meta
    title='Image Extractor: Free Website Image Downloader'
    description='Extract the images from any website for free. Paste a link, see every image with its size and format, and download one or all in a ZIP. No login.'
    noSuffix
    structured={STRUCTURED_DATA}
  />
)

const ImageExtractorTool = () => (
  <Layout
    css={theme({
      maxWidth: layout.large,
      width: '100%',
      minWidth: 0,
      mx: 'auto'
    })}
  >
    <Hero />
    <HowItWorks />
    <ImagesApi />
    <ImagesFaq css={theme({ pt: 0, px: 0, maxWidth: layout.small })} />
  </Layout>
)

export default ImageExtractorTool
