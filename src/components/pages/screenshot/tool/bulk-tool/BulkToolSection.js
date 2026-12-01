import { layout, theme, SECTION_VERTICAL_SPACING } from 'theme'
import React from 'react'

import Container from 'components/elements/Container'

import {
  OptionsPanelOuter,
  PreviewOuter,
  ToolLayout
} from 'components/pages/screenshot'

export const BulkToolSection = ({ optionsPanel, preview, children }) => (
  <Container
    as='section'
    id='tool'
    css={theme({
      px: ['16px', '25px'],
      maxWidth: ['100%', layout.normal, '1460px', '1460px'],
      py: SECTION_VERTICAL_SPACING
    })}
  >
    <ToolLayout>
      <OptionsPanelOuter css={theme({ minHeight: ['auto', 'auto', 550, 550] })}>
        {optionsPanel}
      </OptionsPanelOuter>

      <PreviewOuter css={theme({ minHeight: ['auto', 'auto', 550, 550] })}>
        {preview}
      </PreviewOuter>
    </ToolLayout>

    {children}
  </Container>
)
