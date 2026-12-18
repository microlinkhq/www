import React from 'react'
import { layout, theme } from 'theme'
import Flex from 'components/elements/Flex'
import Heading from 'components/elements/Heading'
import { SignupLink } from 'components/patterns/SignupLink'
import { Caption } from '../shared'

export const HeroIntro = ({ heroLayout }) => (
  <Flex
    css={theme({
      flexDirection: 'column',
      width: ['100%', '100%', '100%', heroLayout.secondaryWidth],
      justifyContent: 'center',
      alignItems: ['center', 'center', 'center', 'flex-start']
    })}
  >
    <Heading
      css={theme({
        px: [2, 3, 4, 0],
        maxWidth: ['100%', '100%', '100%', '640px'],
        textAlign: ['center', 'center', 'center', 'left']
      })}
    >
      Website screenshot API for developers
    </Heading>
    <Caption
      forwardedAs='h2'
      css={theme({
        pt: [3, 3, 4, 4],
        px: [1, 2, 4, 0],
        maxWidth: ['100%', layout.small, layout.small, '640px'],
        textAlign: ['center', 'center', 'center', 'left']
      })}
    >
      The screenshot API for apps and AI agents. Any URL, rendered in a real
      browser, returned as an image with ads and known cookie banners removed by
      default.
    </Caption>
    <Flex
      css={theme({
        pt: [3, 3, 4, 4],
        px: [4, 4, 4, 0],
        width: '100%',
        fontSize: [2, 2, 3, 3],
        justifyContent: ['center', 'center', 'center', 'flex-start']
      })}
    >
      <SignupLink cta='screenshot:hero'>Get your free API key</SignupLink>
    </Flex>
  </Flex>
)
