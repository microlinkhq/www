import React from 'react'
import { layout, theme } from 'theme'
import Flex from 'components/elements/Flex'
import { SignupLink } from 'components/patterns/SignupLink'
import {
  Caption,
  CENTERED_TO_LEFT,
  CENTERED_TO_START,
  Heading,
  STORY_LAYOUT
} from 'components/patterns/ProductStory/shared'

export const HeroCopy = ({
  title,
  description,
  descriptionAs = 'h2',
  children
}) => (
  <Flex
    css={theme({
      flexDirection: 'column',
      width: ['100%', '100%', '100%', STORY_LAYOUT.secondaryWidth],
      justifyContent: 'center',
      alignItems: CENTERED_TO_START
    })}
  >
    <Heading
      css={theme({
        px: [2, 3, 4, 0],
        maxWidth: ['100%', '100%', '100%', '640px'],
        textAlign: CENTERED_TO_LEFT
      })}
    >
      {title}
    </Heading>
    <Caption
      forwardedAs={descriptionAs}
      css={theme({
        pt: [3, 3, 4, 4],
        px: [1, 2, 4, 0],
        maxWidth: ['100%', layout.small, layout.small, '640px'],
        textAlign: CENTERED_TO_LEFT
      })}
    >
      {description}
    </Caption>
    {children}
  </Flex>
)

export const SignupHeroCopy = ({ cta, actionsStyle, ...copy }) => (
  <HeroCopy {...copy}>
    <Flex
      css={theme({
        pt: [3, 3, 4, 4],
        px: [4, 4, 4, 0],
        width: '100%',
        fontSize: [2, 2, 3, 3],
        justifyContent: CENTERED_TO_START,
        ...actionsStyle
      })}
    >
      <SignupLink cta={cta}>Get your free API key</SignupLink>
    </Flex>
  </HeroCopy>
)
