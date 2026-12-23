import React from 'react'
import { SECTION_VERTICAL_SPACING, theme } from 'theme'
import Flex from 'components/elements/Flex'
import { STORY_LAYOUT } from 'components/patterns/ProductStory/shared'

export const HeroFrame = ({ intro, demoMinWidth = 0, children }) => (
  <Flex
    id='hero'
    as='section'
    css={theme({
      flexDirection: 'column',
      alignItems: 'center',
      pt: [3, 3, 1, 0],
      pb: SECTION_VERTICAL_SPACING,
      px: [2, 3, 4, 5]
    })}
  >
    <Flex
      css={theme({
        width: '100%',
        maxWidth: STORY_LAYOUT.maxWidth,
        mx: 'auto',
        flexDirection: ['column', 'column', 'column', 'row'],
        alignItems: ['center', 'center', 'center', 'stretch'],
        gap: STORY_LAYOUT.gap
      })}
    >
      {intro}
      <Flex
        css={theme({
          width: ['100%', '100%', '100%', STORY_LAYOUT.mainWidth],
          minWidth: demoMinWidth,
          pt: [4, 4, 5, 0],
          flexDirection: 'column',
          justifyContent: 'center',
          alignItems: 'center'
        })}
      >
        {children}
      </Flex>
    </Flex>
  </Flex>
)
