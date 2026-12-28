import React from 'react'
import { layout, theme, SECTION_VERTICAL_SPACING } from 'theme'

import Flex from 'components/elements/Flex'
import Heading from 'components/elements/Heading'
import Caption from 'components/patterns/Caption/Caption'
import { ToolVariants } from 'components/patterns/Tools/ToolVariants'

export const ToolHero = ({
  title,
  caption,
  titleMaxWidth = layout.large,
  captionMaxWidth = layout.large
}) => (
  <Flex
    as='section'
    id='hero'
    css={theme({
      flexDirection: 'column',
      alignItems: 'center',
      pt: 1,
      pb: SECTION_VERTICAL_SPACING
    })}
  >
    <Heading css={theme({ px: 3, maxWidth: titleMaxWidth })}>{title}</Heading>
    <Caption
      forwardedAs='h2'
      css={theme({
        pt: [2, 2, 3, 3],
        px: 3,
        maxWidth: captionMaxWidth
      })}
    >
      {caption}
    </Caption>
    <ToolVariants />
  </Flex>
)
