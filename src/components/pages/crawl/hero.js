import React from 'react'
import { SECTION_VERTICAL_SPACING, layout, theme } from 'theme'

import Box from 'components/elements/Box'
import Container from 'components/elements/Container'
import Flex from 'components/elements/Flex'
import LineBreak from 'components/elements/LineBreak'
import ArrowLink from 'components/patterns/ArrowLink'
import {
  Caption,
  GradientText,
  Heading,
  SectionNote
} from 'components/patterns/ProductStory'
import { RequestAndResponse } from 'components/patterns/RequestExample'
import { SignupButton } from 'components/patterns/SignupButton'

import { CRAWL_EXAMPLE } from './example'
import { HERO } from './shared'

const EDITOR_HEIGHT = 320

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
      <ArrowLink href='/docs/guides/common/crawl-a-site'>
        Read the guide
      </ArrowLink>
    </Flex>
    <Box
      css={theme({
        width: '100%',
        minWidth: 0,
        maxWidth: layout.large,
        pt: [4, 4, 5, 5]
      })}
    >
      <RequestAndResponse height={EDITOR_HEIGHT} {...CRAWL_EXAMPLE} />
      <SectionNote>{HERO.note}</SectionNote>
    </Box>
  </Container>
)
