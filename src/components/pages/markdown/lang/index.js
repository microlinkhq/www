import React from 'react'
import { colors } from 'theme'

import { LangLandingPage } from 'components/patterns/LangLandingPage'
import { ToolCardCta } from 'components/patterns/LangLandingPage/tool-card-cta'

import { ACCENT } from './landing'
import MarkdownDemo from './markdown-demo'

export { LangHead } from 'components/patterns/LangLandingPage'

const MarkdownLang = ({ config }) => (
  <LangLandingPage
    config={config}
    path='/markdown'
    accent={ACCENT}
    comparisonAccent={colors.red6}
    demo={<MarkdownDemo alt={config.hero.demoAlt} />}
    toolCta={<ToolCardCta tool={config.tool} />}
  />
)

export default MarkdownLang
