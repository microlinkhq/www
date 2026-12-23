import React from 'react'

import Box from 'components/elements/Box'
import Container from 'components/elements/Container'
import Subhead from 'components/elements/Subhead'
import Caption from 'components/patterns/Caption/Caption'
import { layout, theme, SECTION_VERTICAL_SPACING } from 'theme'

export const Section = ({ children, css: cssProp, ...props }) => (
  <Container
    as='section'
    css={theme({
      width: '100%',
      maxWidth: '100%',
      px: 3,
      py: SECTION_VERTICAL_SPACING,
      position: 'relative',
      ...cssProp
    })}
    {...props}
  >
    {children}
  </Container>
)

export const SectionHeader = ({ title, caption }) => (
  <Box
    css={theme({
      maxWidth: layout.large,
      mx: 'auto',
      textAlign: 'center',
      px: 3
    })}
  >
    <Subhead variant='gradient'>{title}</Subhead>
    <Caption
      forwardedAs='p'
      css={theme({
        mx: 'auto',
        pt: [3, 3, 4, 4],
        maxWidth: layout.large
      })}
    >
      {caption}
    </Caption>
  </Box>
)
