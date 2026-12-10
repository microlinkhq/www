import React from 'react'
import { theme, layout } from 'theme'
import Layout from 'components/patterns/Layout'
import Meta from 'components/elements/Meta/Meta'
import { Hero } from 'components/pages/linkedin-post-inspector/hero'
import { HowItWorks } from 'components/pages/linkedin-post-inspector/how-it-works'
import { ApiSection } from 'components/pages/linkedin-post-inspector/api'
import { InspectorFaq } from 'components/pages/linkedin-post-inspector/faq'
import { STRUCTURED_DATA } from 'components/pages/linkedin-post-inspector/structured-data'

export const Head = () => (
  <Meta
    title='LinkedIn Post Inspector: Preview a Link Without Logging In'
    description='Free LinkedIn Post Inspector. Paste a URL to see the card LinkedIn will show and which og tags are missing, with the fix. No LinkedIn login.'
    noSuffix
    structured={STRUCTURED_DATA}
  />
)

const LinkedInPostInspectorTool = () => (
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
    <ApiSection />
    <InspectorFaq css={theme({ pt: 0, px: 0 })} />
  </Layout>
)

export default LinkedInPostInspectorTool
