import React from 'react'
import { SECTION_VERTICAL_SPACING, layout, theme } from 'theme'

import Container from 'components/elements/Container'
import Flex from 'components/elements/Flex'
import LineBreak from 'components/elements/LineBreak'
import ArrowLink from 'components/patterns/ArrowLink'
import {
  Caption,
  GradientText,
  Heading
} from 'components/patterns/ProductStory'
import { SignupButton } from 'components/patterns/SignupButton'

import { HERO } from './shared'
import { ScrapeTool } from './tool'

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
        flexDirection: 'column',
        width: '100%',
        maxWidth: layout.large,
        mx: 'auto'
      })}
    >
      <ScrapeTool />
    </Flex>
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
  </Container>
)
