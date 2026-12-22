import React from 'react'

import { LangLandingPage } from 'components/patterns/LangLandingPage'
import { ToolCardCta } from 'components/patterns/LangLandingPage/tool-card-cta'

import { ACCENT } from './landing'
import MetadataDemo from './metadata-demo'

export { LangHead } from 'components/patterns/LangLandingPage'

const MetadataLang = ({ config }) => (
  <LangLandingPage
    config={config}
    path='/metadata'
    accent={ACCENT}
    demo={<MetadataDemo alt={config.hero.demoAlt} />}
    toolCta={<ToolCardCta tool={config.tool} />}
  />
)

export default MetadataLang
