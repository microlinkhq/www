import React from 'react'
import Layout from 'components/patterns/Layout'
import Meta from 'components/elements/Meta/Meta'
import { ToolHero } from 'components/pages/screenshot/tool/hero'
import { HtmlToImageTool } from 'components/pages/html-to-image/tool'
import { HowItWorks } from 'components/pages/html-to-image/how-it-works'
import { HtmlToImageApi } from 'components/pages/html-to-image/api'
import { HtmlToImageFaq } from 'components/pages/html-to-image/faq'
import { STRUCTURED_DATA } from 'components/pages/html-to-image/structured-data'

export const Head = () => (
  <Meta
    title='HTML to Image Converter: PNG, JPG and WebP'
    description='Paste HTML and CSS and download it as a PNG, JPG or WebP image, rendered in a real Chrome browser at 1x or 2x. Free, no login.'
    structured={STRUCTURED_DATA}
  />
)

const HtmlToImagePage = () => (
  <Layout>
    <ToolHero
      title='HTML to image converter'
      caption='Paste HTML and CSS and get a PNG, JPG or WebP image, rendered in a real Chrome browser.'
    />
    <HtmlToImageTool />
    <HowItWorks />
    <HtmlToImageApi />
    <HtmlToImageFaq />
  </Layout>
)

export default HtmlToImagePage
