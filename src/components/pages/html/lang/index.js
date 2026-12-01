import React from 'react'
import { colors } from 'theme'

import { LangLandingPage } from 'components/patterns/LangLandingPage'
import { ToolLinkCta } from 'components/patterns/LangLandingPage/tool-link-cta'

import HtmlDemo from './html-demo'
import { LANG_LANDINGS } from './registry'

export { LangHead } from 'components/patterns/LangLandingPage'

const ACCENT = colors.violet7

const HtmlLang = ({ config }) => (
  <LangLandingPage
    config={config}
    langs={LANG_LANDINGS}
    accent={ACCENT}
    demo={<HtmlDemo alt={config.hero.demoAlt} />}
    toolCta={<ToolLinkCta tool={config.tool} />}
  />
)

export default HtmlLang
