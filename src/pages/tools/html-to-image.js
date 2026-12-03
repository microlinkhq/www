import React from 'react'
import Layout from 'components/patterns/Layout'
import Meta from 'components/elements/Meta/Meta'
import { ToolHero } from 'components/pages/screenshot/tool/hero'
import { HtmlToImageTool } from 'components/pages/html-to-image/tool'
import { HowItWorks } from 'components/pages/html-to-image/how-it-works'
import { HtmlToImageApi } from 'components/pages/html-to-image/api'
import { SocialSizes } from 'components/pages/html-to-image/social-sizes'
import { HtmlToImageFaq } from 'components/pages/html-to-image/faq'
import { STRUCTURED_DATA } from 'components/pages/html-to-image/structured-data'

export const Head = () => (
  <Meta
    title='HTML to Image: Convert HTML to PNG, JPG or WebP'
    description='Convert HTML and CSS to a PNG, JPG or WebP image, rendered in a real Chrome browser. Live preview, Open Graph templates and social sizes. Free, no login.'
    structured={STRUCTURED_DATA}
  />
)

const HtmlToImagePage = () => (
  <Layout>
    <ToolHero
      title='HTML to image converter'
      caption='Paste HTML and CSS, preview it live and download a PNG, JPG or WebP. Start from an Open Graph template or your own code.'
    />
    <HtmlToImageTool />
    <HowItWorks />
    <SocialSizes />
    <HtmlToImageApi />
    <HtmlToImageFaq />
  </Layout>
)

export default HtmlToImagePage
