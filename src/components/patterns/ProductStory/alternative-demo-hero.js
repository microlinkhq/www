import React from 'react'
import { layout, SECTION_VERTICAL_SPACING, theme } from 'theme'
import Box from 'components/elements/Box'
import Flex from 'components/elements/Flex'
import Heading from 'components/elements/Heading'
import BluePrintBackground from 'components/patterns/BluePrintBackground/BluePrintBackground'
import Caption from 'components/patterns/Caption/Caption'
import { trackEvent } from 'helpers/gtag'

import { AlternativeHeroActions } from './alternative-hero-actions'
import { GradientText } from './section'

const TabletBreak = () => (
  <>
    {' '}
    <Box as='br' css={theme({ display: ['none', 'none', 'block', 'block'] })} />
  </>
)

const DesktopBreak = () => (
  <>
    <Box
      as='span'
      css={theme({ display: ['inline', 'inline', 'inline', 'none'] })}
    >
      &nbsp;
    </Box>
    <Box as='br' css={theme({ display: ['none', 'none', 'none', 'block'] })} />
  </>
)

export const AlternativeDemoHero = ({
  slug,
  competitor,
  headline,
  breaksOnDesktopOnly = false,
  caption,
  secondaryHref,
  secondaryLabel,
  children
}) => (
  <BluePrintBackground as='section' id='hero'>
    <Flex
      css={theme({
        flexDirection: 'column',
        alignItems: 'center',
        pt: 3,
        pb: SECTION_VERTICAL_SPACING,
        px: [3, 3, 4, 4]
      })}
    >
      <Heading
        variant={null}
        css={theme({
          textAlign: 'center',
          maxWidth: '100%',
          color: 'black'
        })}
      >
        {`The ${competitor} `}
        <GradientText>alternative</GradientText>
        {breaksOnDesktopOnly ? <DesktopBreak /> : <TabletBreak />}
        {headline}
      </Heading>

      <Caption
        forwardedAs='h2'
        css={theme({
          pt: [3, 3, 4, 4],
          maxWidth: layout.large,
          color: 'black'
        })}
      >
        {caption}
      </Caption>

      <AlternativeHeroActions
        cta={`alternative-${slug}:hero`}
        secondaryHref={secondaryHref}
        secondaryLabel={secondaryLabel}
        onClick={() => trackEvent('alternative cta', { competitor: slug })}
      />

      {children}
    </Flex>
  </BluePrintBackground>
)
