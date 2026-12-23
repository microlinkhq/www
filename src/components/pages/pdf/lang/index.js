import React from 'react'
import { SECTION_VERTICAL_SPACING } from 'theme'

import { LangLandingPage } from 'components/patterns/LangLandingPage'
import { ToolCardCta } from 'components/patterns/LangLandingPage/tool-card-cta'

import { ACCENT } from '../shared'
import PdfDemo from './pdf-demo'

export { LangHead } from 'components/patterns/LangLandingPage'

const PdfLang = ({ config }) => (
  <LangLandingPage
    config={config}
    path='/pdf'
    accent={ACCENT}
    demo={<PdfDemo />}
    heroPaddingBottom={SECTION_VERTICAL_SPACING}
    toolCta={<ToolCardCta tool={config.tool} />}
  />
)

export default PdfLang
