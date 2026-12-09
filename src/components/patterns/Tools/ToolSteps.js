import React from 'react'
import { SECTION_VERTICAL_SPACING, layout, space, theme } from 'theme'
import Box from 'components/elements/Box'
import Flex from 'components/elements/Flex'
import Subhead from 'components/elements/Subhead'
import Text from 'components/elements/Text'
import Caption from 'components/patterns/Caption/Caption'
import { withBrandLogosTree } from 'components/patterns/BrandName/tree'

const StepNumber = ({ children }) => (
  <Flex
    aria-hidden
    css={theme({
      alignItems: 'center',
      justifyContent: 'center',
      flexShrink: 0,
      width: space[4],
      height: space[4],
      borderRadius: '50%',
      bg: 'black',
      color: 'white',
      fontFamily: 'sans',
      fontSize: 1,
      fontWeight: 'bold',
      fontVariantNumeric: 'tabular-nums'
    })}
  >
    {children}
  </Flex>
)

export const ToolSteps = ({ title, caption, steps }) => (
  <Box
    as='section'
    id='how-it-works'
    css={theme({
      py: SECTION_VERTICAL_SPACING,
      width: '100%',
      maxWidth: layout.small,
      mx: 'auto'
    })}
  >
    <Subhead>{withBrandLogosTree(title)}</Subhead>
    <Caption forwardedAs='p' css={theme({ pt: [3, 3, 4, 4], px: [4, 0] })}>
      {withBrandLogosTree(caption)}
    </Caption>
    <Box
      as='ol'
      css={theme({ listStyle: 'none', p: 0, m: 0, pt: [4, 4, 5, 5] })}
    >
      {steps.map(({ name, text }, index) => (
        <Flex
          as='li'
          key={name}
          css={theme({ gap: 3, alignItems: 'flex-start', pb: 4, px: [3, 0] })}
        >
          <StepNumber>{index + 1}</StepNumber>
          <Box>
            <Text as='h3' css={theme({ fontWeight: 'bold' })}>
              {withBrandLogosTree(name)}
            </Text>
            <Text as='p' css={theme({ pt: 1, color: 'black60' })}>
              {withBrandLogosTree(text)}
            </Text>
          </Box>
        </Flex>
      ))}
    </Box>
  </Box>
)
