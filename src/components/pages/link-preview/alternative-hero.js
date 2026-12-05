import React from 'react'
import { layout, SECTION_VERTICAL_SPACING, theme } from 'theme'
import Caption from 'components/patterns/Caption/Caption'
import { AlternativeHeroActions } from 'components/patterns/ProductStory/alternative-hero-actions'
import BluePrintBackground from 'components/patterns/BluePrintBackground/BluePrintBackground'
import { trackEvent } from 'helpers/gtag'
import { GradientText } from 'components/patterns/ProductStory'
import Box from 'components/elements/Box'
import Flex from 'components/elements/Flex'
import Heading from 'components/elements/Heading'
import { InteractiveExample } from 'components/pages/embed'
import {
  LINK_PREVIEW_HREF,
  LINK_PREVIEW_LABEL
} from 'components/pages/link-preview/alternative'

export const LinkPreviewAlternativeHero = ({
  slug,
  competitor,
  headline,
  caption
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
        The {competitor} <GradientText>alternative</GradientText>{' '}
        <Box
          as='br'
          css={theme({ display: ['none', 'none', 'block', 'block'] })}
        />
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
        secondaryHref={LINK_PREVIEW_HREF}
        secondaryLabel={LINK_PREVIEW_LABEL}
        onClick={() => trackEvent('alternative cta', { competitor: slug })}
      />

      <Flex
        css={theme({
          pt: [4, 4, 5, 5],
          width: '100%',
          maxWidth: layout.large,
          mx: 'auto',
          flexDirection: 'column',
          alignItems: 'center'
        })}
      >
        <InteractiveExample flat hideFooter />
      </Flex>
    </Flex>
  </BluePrintBackground>
)
