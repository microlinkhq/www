import React from 'react'
import { colors } from 'theme'

import { LangLandingPage } from 'components/patterns/LangLandingPage'
import { ToolCardCta } from 'components/patterns/LangLandingPage/tool-card-cta'

import ScreenshotDemo from './screenshot-demo'

export { LangHead } from 'components/patterns/LangLandingPage'

const ACCENT = colors.red6

const ScreenshotLang = ({ config }) => (
  <LangLandingPage
    config={config}
    path='/screenshot'
    accent={ACCENT}
    demo={<ScreenshotDemo alt={config.hero.demoAlt} />}
    highlightFrameworkByLabel
    toolCta={<ToolCardCta tool={config.tool} />}
  />
)

export default ScreenshotLang
