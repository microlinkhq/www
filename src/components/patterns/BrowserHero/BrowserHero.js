import React from 'react'
import { layout, theme } from 'theme'
import Box from 'components/elements/Box'
import Flex from 'components/elements/Flex'
import { Link } from 'components/elements/Link'
import {
  Caption,
  CENTERED_TO_LEFT,
  CENTERED_TO_START,
  Heading
} from 'components/patterns/ProductStory'
import { SignupLink } from 'components/patterns/SignupLink'

export const BROWSER_HERO_LAYOUT = {
  maxWidth: ['100%', '100%', '100%', `calc(${layout.large} * 1.7)`],
  mainWidth: '55%',
  secondaryWidth: '45%',
  gap: [1, 1, 1, 5]
}

export const BrowserHeroIntro = ({
  title,
  description,
  cta,
  ctaLabel = 'Get your free API key',
  secondaryHref,
  secondaryLabel = 'Read the docs'
}) => (
  <Flex
    css={theme({
      flexDirection: 'column',
      width: ['100%', '100%', '100%', BROWSER_HERO_LAYOUT.secondaryWidth],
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
      forwardedAs='h2'
      css={theme({
        pt: [3, 3, 4, 4],
        px: [1, 2, 4, 0],
        maxWidth: ['100%', layout.small, layout.small, '640px'],
        textAlign: CENTERED_TO_LEFT
      })}
    >
      {description}
    </Caption>
    <Flex
      css={theme({
        pt: [3, 3, 4, 4],
        px: [4, 4, 4, 0],
        width: '100%',
        fontSize: [2, 2, 3, 3],
        justifyContent: CENTERED_TO_START,
        gap: [3, 3, 4, 4],
        flexDirection: ['column', 'row', 'row', 'row'],
        alignItems: 'center'
      })}
    >
      <SignupLink cta={cta}>{ctaLabel}</SignupLink>
      {secondaryHref && <Link href={secondaryHref}>{secondaryLabel}</Link>}
    </Flex>
  </Flex>
)

export const BrowserHero = ({ intro, children }) => (
  <Flex
    id='hero'
    as='section'
    css={theme({
      flexDirection: 'column',
      alignItems: 'center',
      pt: [3, 3, 1, 0],
      pb: [4, 4, 5, 5],
      px: [2, 3, 4, 5]
    })}
  >
    <Flex
      css={theme({
        width: '100%',
        maxWidth: BROWSER_HERO_LAYOUT.maxWidth,
        mx: 'auto',
        flexDirection: ['column', 'column', 'column', 'row'],
        alignItems: ['center', 'center', 'center', 'stretch'],
        gap: BROWSER_HERO_LAYOUT.gap
      })}
    >
      <BrowserHeroIntro {...intro} />
      <Flex
        css={theme({
          width: ['100%', '100%', '100%', BROWSER_HERO_LAYOUT.mainWidth],
          minWidth: 0,
          pt: [4, 4, 5, 0],
          flexDirection: 'column',
          justifyContent: 'center',
          alignItems: 'center'
        })}
      >
        <Box
          css={theme({
            display: 'flex',
            flexDirection: 'column',
            maxWidth: ['100%', '95%', '85%', '100%'],
            width: ['100%', '95%', '85%', '100%'],
            minWidth: 0,
            position: 'relative'
          })}
        >
          {children}
        </Box>
      </Flex>
    </Flex>
  </Flex>
)
