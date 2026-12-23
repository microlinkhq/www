import { theme } from 'theme'
import React from 'react'

import {
  OptionsPanelOuter,
  PreviewOuter
} from 'components/patterns/Tools/layout'
import { ToolSection } from 'components/patterns/Tools/capture/ToolSection'

export const BulkToolSection = ({ optionsPanel, preview, children }) => (
  <ToolSection history={children}>
    <OptionsPanelOuter css={theme({ minHeight: ['auto', 'auto', 550, 550] })}>
      {optionsPanel}
    </OptionsPanelOuter>

    <PreviewOuter css={theme({ minHeight: ['auto', 'auto', 550, 550] })}>
      {preview}
    </PreviewOuter>
  </ToolSection>
)
