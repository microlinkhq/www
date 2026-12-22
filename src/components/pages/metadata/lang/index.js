import React from 'react'

import { LangLandingPage } from 'components/patterns/LangLandingPage'
import { ToolCardCta } from 'components/patterns/LangLandingPage/tool-card-cta'

import MetadataDemo from './metadata-demo'

export { LangHead } from 'components/patterns/LangLandingPage'

const ACCENT = '#3e55ff'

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
