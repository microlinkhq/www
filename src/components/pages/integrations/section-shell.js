import React from 'react'

import Container from 'components/elements/Container'
import Subhead from 'components/elements/Subhead'
import { layout, SECTION_VERTICAL_SPACING, theme } from 'theme'

export const SectionShell = ({ id, title, children }) => (
  <Container
    as='section'
    id={id}
    aria-labelledby={`${id}-title`}
    css={theme({
      alignItems: 'flex-start',
      maxWidth: layout.normal,
      py: SECTION_VERTICAL_SPACING,
      px: 4,
      borderTop: 1,
      borderTopColor: 'black05'
    })}
  >
    <Subhead id={`${id}-title`} css={theme({ textAlign: 'left' })}>
      {title}
    </Subhead>
    {children}
  </Container>
)
