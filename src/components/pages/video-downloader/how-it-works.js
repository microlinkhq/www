import React from 'react'
import { SECTION_VERTICAL_SPACING, layout, space, theme } from 'theme'
import Box from 'components/elements/Box'
import Flex from 'components/elements/Flex'
import Subhead from 'components/elements/Subhead'
import Text from 'components/elements/Text'
import Caption from 'components/patterns/Caption/Caption'

export const STEPS = [
  {
    name: 'Copy the link',
    text: 'Open the post or page that plays the video and copy its URL from the address bar or the share menu.'
  },
  {
    name: 'Paste it and find the video',
    text: 'Paste the link above and press Find video. Microlink opens the page in a real browser and resolves the video file behind the player.'
  },
  {
    name: 'Preview and download',
    text: 'Play the preview to check it is the right clip, then press Download to save the file the platform serves, in its original quality.'
  }
]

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

export const HowItWorks = () => (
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
    <Subhead>How to download a video from a link</Subhead>
    <Caption forwardedAs='p' css={theme({ pt: [3, 3, 4, 4], px: [4, 0] })}>
      Three steps, in the browser you are using right now.
    </Caption>
    <Box
      as='ol'
      css={theme({ listStyle: 'none', p: 0, m: 0, pt: [4, 4, 5, 5] })}
    >
      {STEPS.map(({ name, text }, index) => (
        <Flex
          as='li'
          key={name}
          css={theme({ gap: 3, alignItems: 'flex-start', pb: 4, px: [3, 0] })}
        >
          <StepNumber>{index + 1}</StepNumber>
          <Box>
            <Text as='h3' css={theme({ fontWeight: 'bold' })}>
              {name}
            </Text>
            <Text as='p' css={theme({ pt: 1, color: 'black60' })}>
              {text}
            </Text>
          </Box>
        </Flex>
      ))}
    </Box>
  </Box>
)
