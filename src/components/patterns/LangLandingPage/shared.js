import React from 'react'
import { SECTION_VERTICAL_SPACING, layout, theme } from 'theme'

import Box from 'components/elements/Box'
import Container from 'components/elements/Container'
import Subhead from 'components/elements/Subhead'

import Caption from 'components/patterns/Caption/Caption'

export const SECTION_MAX_WIDTH = '1100px'
export const CONTENT_WIDTH = layout.normal

export const CODE_FULL_WIDTH = {
  '& > div, & > div > div:first-child': { width: '100%' }
}

export const SectionContainer = ({ id, children }) => (
  <Container
    as='section'
    id={id}
    css={theme({
      bg: 'transparent',
      maxWidth: '100%',
      pt: SECTION_VERTICAL_SPACING,
      pb: SECTION_VERTICAL_SPACING,
      px: [3, 3, 4, 4],
      alignItems: 'center',
      position: 'relative'
    })}
  >
    {children}
  </Container>
)

export const SectionHead = ({ title, caption, pt }) => (
  <Box
    css={theme({
      textAlign: 'center',
      width: '100%',
      maxWidth: CONTENT_WIDTH,
      mx: 'auto',
      pt,
      pb: [4, 4, 5, 5]
    })}
  >
    <Subhead
      css={theme({
        textAlign: 'center'
      })}
    >
      {title}
    </Subhead>
    {caption && (
      <Caption
        forwardedAs='div'
        css={theme({
          pt: [3, 3, 4, 4],
          textAlign: 'center',
          maxWidth: CONTENT_WIDTH,
          mx: 'auto'
        })}
      >
        {caption}
      </Caption>
    )}
  </Box>
)
