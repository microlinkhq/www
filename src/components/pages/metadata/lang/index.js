import React from 'react'

import { LangLandingPage } from 'components/patterns/LangLandingPage'
import { ToolCardCta } from 'components/patterns/LangLandingPage/tool-card-cta'

import MetadataDemo from './metadata-demo'
import { LANG_LANDINGS } from './registry'

export { LangHead } from 'components/patterns/LangLandingPage'

const ACCENT = '#3e55ff'

const MetadataLang = ({ config }) => (
  <LangLandingPage
    config={config}
    langs={LANG_LANDINGS}
    accent={ACCENT}
    demo={<MetadataDemo alt={config.hero.demoAlt} />}
    toolCta={<ToolCardCta tool={config.tool} />}
  />
)

export default MetadataLang
