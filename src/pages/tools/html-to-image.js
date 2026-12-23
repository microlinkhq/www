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
    title='HTML to Image: Convert HTML to PNG or JPG'
    description='Convert HTML and CSS to PNG or JPG in a real Chrome browser. Open Graph templates, live preview and an image URL that renders on demand. Free, no login.'
    structured={STRUCTURED_DATA}
  />
)

const HtmlToImagePage = () => (
  <Layout>
    <ToolHero
      title='HTML to image converter'
      caption='Paste HTML and CSS, preview it live, then download the image or copy a URL that renders a new one for every value you pass.'
    />
    <HtmlToImageTool />
    <HowItWorks />
    <SocialSizes />
    <HtmlToImageApi />
    <HtmlToImageFaq />
  </Layout>
)

export default HtmlToImagePage
