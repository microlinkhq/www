import React from 'react'
import { colors } from 'theme'

import { LangLandingPage } from 'components/patterns/LangLandingPage'
import { ToolLinkCta } from 'components/patterns/LangLandingPage/tool-link-cta'

import LogoDemo from './logo-demo'
import { LANG_LANDINGS } from './registry'

export { LangHead } from 'components/patterns/LangLandingPage'

const ACCENT = colors.yellow7

const LogoLang = ({ config }) => (
  <LangLandingPage
    config={config}
    langs={LANG_LANDINGS}
    accent={ACCENT}
    comparisonAccent={colors.red6}
    demo={<LogoDemo alt={config.hero.demoAlt} />}
    toolCta={<ToolLinkCta tool={config.tool} />}
  />
)

export default LogoLang
