import React from 'react'

import Box from 'components/elements/Box'
import Flex from 'components/elements/Flex'
import Text from 'components/elements/Text'

import { space, theme } from 'theme'

export const FeatureItem = ({
  mark,
  markColors,
  markText,
  title,
  titleAs,
  titleLineHeight,
  description
}) => (
  <Flex
    as='li'
    css={theme({
      gap: 3,
      alignItems: 'flex-start',
      minWidth: 0
    })}
  >
    <Flex
      css={theme({
        width: space[4],
        height: space[4],
        flexShrink: 0,
        alignItems: 'center',
        justifyContent: 'center',
        bg: markColors.bg,
        border: 1,
        borderColor: markColors.border,
        borderRadius: 3,
        ...markText
      })}
      aria-hidden='true'
    >
      {mark}
    </Flex>
    <Box css={theme({ minWidth: 0 })}>
      <Text
        as={titleAs}
        css={theme({
          m: 0,
          color: 'black',
          fontSize: [1, 1, 2, 2],
          fontWeight: 'bold',
          lineHeight: titleLineHeight
        })}
      >
        {title}
      </Text>
      <Text
        css={theme({
          m: 0,
          mt: 1,
          color: 'black80',
          fontSize: [0, 0, 1, 1],
          lineHeight: 2
        })}
      >
        {description}
      </Text>
    </Box>
  </Flex>
)
