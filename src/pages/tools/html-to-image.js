import React from 'react'
import Layout from 'components/patterns/Layout'
import Meta from 'components/elements/Meta/Meta'
import { ToolHero } from 'components/patterns/Tools/marketing/hero'
import { HtmlToImageTool } from 'components/pages/html-to-image/tool'
import { HowItWorks } from 'components/pages/html-to-image/how-it-works'
import { HtmlToImageApi } from 'components/pages/html-to-image/api'
import { SocialSizes } from 'components/pages/html-to-image/social-sizes'
import { HtmlToImageFaq } from 'components/pages/html-to-image/faq'
import { STRUCTURED_DATA } from 'components/pages/html-to-image/structured-data'

export const Head = () => (
  <Meta
    title='HTML to Image: Free HTML to PNG or JPG Converter'
    description='Convert HTML to an image for free. Paste HTML and CSS or an Open Graph template, preview it live and download a PNG or JPG rendered in Chrome. No login.'
    structured={STRUCTURED_DATA}
  />
)

const HtmlToImagePage = () => (
  <Layout>
    <ToolHero
      title='HTML to image converter'
      caption='Paste HTML and CSS, preview it live, then download a PNG or JPG. Free, no login.'
    />
    <HtmlToImageTool />
    <HowItWorks />
    <SocialSizes />
    <HtmlToImageApi />
    <HtmlToImageFaq />
  </Layout>
)

export default HtmlToImagePage
