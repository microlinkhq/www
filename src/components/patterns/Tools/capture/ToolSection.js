import { layout, theme, SECTION_VERTICAL_SPACING } from 'theme'
import React from 'react'

import Container from 'components/elements/Container'

import { ToolLayout } from 'components/patterns/Tools/layout'

export const ToolSection = ({ history, children }) => (
  <Container
    as='section'
    id='tool'
    css={theme({
      px: ['16px', '25px'],
      maxWidth: ['100%', layout.normal, '1460px', '1460px'],
      py: SECTION_VERTICAL_SPACING
    })}
  >
    <ToolLayout>{children}</ToolLayout>
    {history}
  </Container>
)
