import React from 'react'
import { SECTION_VERTICAL_SPACING, layout, theme } from 'theme'

import Container from 'components/elements/Container'
import Flex from 'components/elements/Flex'
import LineBreak from 'components/elements/LineBreak'
import Text from 'components/elements/Text'
import ArrowLink from 'components/patterns/ArrowLink'
import {
  Caption,
  GradientText,
  Heading
} from 'components/patterns/ProductStory'
import { RequestAndResponse } from 'components/patterns/RequestExample'
import { SignupButton } from 'components/patterns/SignupButton'

import { LIST_EXAMPLE } from './examples'
import { HERO } from './shared'

const HERO_EDITOR_HEIGHT = 300

export const Hero = () => (
  <Container
    as='section'
    id='hero'
    css={theme({
      alignItems: 'center',
      maxWidth: '100%',
      pt: [4, 4, 4, 5],
      pb: SECTION_VERTICAL_SPACING,
      px: [3, 3, 4, 4]
    })}
  >
    <Heading variant={null}>
      {HERO.title}
      <LineBreak />{' '}
      <GradientText css={theme({ fontSize: 'inherit' })}>
        {HERO.titleAccent}
      </GradientText>
    </Heading>
    <Caption
      forwardedAs='p'
      css={theme({ pt: 3, mx: 'auto', maxWidth: layout.normal })}
    >
      {HERO.description}
    </Caption>
    <Flex
      css={theme({
        pt: 4,
        gap: 4,
        alignItems: 'center',
        justifyContent: 'center',
        flexWrap: 'wrap'
      })}
    >
      <SignupButton cta={HERO.cta}>Start for free</SignupButton>
      <ArrowLink href='/docs/guides/data-extraction'>Read the guide</ArrowLink>
    </Flex>
    <Flex
      css={theme({
        flexDirection: 'column',
        width: '100%',
        maxWidth: layout.large,
        mx: 'auto',
        pt: [4, 4, 5, 5]
      })}
    >
      <Text css={theme({ pb: 3, textAlign: 'center' })}>
        A shop page becomes a list of products. Press play to run&nbsp;it.
      </Text>
      <RequestAndResponse
        request={LIST_EXAMPLE.request}
        response={LIST_EXAMPLE.response}
        height={HERO_EDITOR_HEIGHT}
      />
    </Flex>
  </Container>
)
