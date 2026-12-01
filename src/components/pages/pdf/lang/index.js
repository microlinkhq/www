import React from 'react'
import { SECTION_VERTICAL_SPACING } from 'theme'

import { LangLandingPage } from 'components/patterns/LangLandingPage'
import { ToolCardCta } from 'components/patterns/LangLandingPage/tool-card-cta'

import { ACCENT } from '../shared'
import PdfDemo from './pdf-demo'
import { LANG_LANDINGS } from './registry'

export { LangHead } from 'components/patterns/LangLandingPage'

const PdfLang = ({ config }) => (
  <LangLandingPage
    config={config}
    langs={LANG_LANDINGS}
    accent={ACCENT}
    demo={<PdfDemo />}
    heroPaddingBottom={SECTION_VERTICAL_SPACING}
    toolCta={<ToolCardCta tool={config.tool} />}
  />
)

export default PdfLang
